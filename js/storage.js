// The static site keeps authentication and each user's JSON state in Supabase.
const warehouseStorage = (() => {
  const keys = new Map([
    ['sklad_items_v4', 'items'],
    ['sklad_photos', 'photos'],
    ['sklad_operation_history_v1', 'operations'],
    ['sklad_term_history_v1', 'terms'],
    ['sklad_inventory_session_v1', 'session'],
    ['sklad_theme', 'theme']
  ]);
  const values = new Map();
  const status = document.getElementById('storage-status');
  const retry = document.getElementById('storage-retry');
  const authScreen = document.getElementById('auth-screen');
  const authForm = document.getElementById('auth-form');
  const authError = document.getElementById('auth-error');
  const appShell = document.getElementById('app-shell');
  let client, userId, revision = 0, dirty = false, blocked = false, savePromise = null;

  function showAuthError(message) {
    authError.textContent = message;
    authError.hidden = !message;
  }

  function notify(message, allowRetry = false) {
    status.hidden = !message;
    status.querySelector('span').textContent = message;
    retry.hidden = !allowRetry;
  }

  function currentState() {
    return Object.fromEntries([...keys].map(([key, field]) => {
      const raw = values.get(key);
      return [field, field === 'theme' ? raw ?? null : JSON.parse(raw ?? 'null')];
    }));
  }

  function applyState(state) {
    if (!state || !Array.isArray(state.items) || !Array.isArray(state.operations)
      || !Array.isArray(state.terms) || !state.photos || typeof state.photos !== 'object') {
      throw new Error('Invalid warehouse state');
    }
    values.clear();
    for (const [key, field] of keys) {
      const value = state[field];
      if (value !== null && value !== undefined) {
        values.set(key, field === 'theme' ? value : JSON.stringify(value));
      }
    }
    document.documentElement.dataset.theme = state.theme === 'dark' ? 'dark' : 'light';
  }

  function validImportState(state) {
    const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
    return record(state)
      && Array.isArray(state.items) && state.items.every(item => record(item)
        && Number.isSafeInteger(item.id) && Number.isSafeInteger(item.qty) && item.qty >= 0
        && typeof item.name === 'string' && typeof item.cat === 'string'
        && ['item', 'container'].includes(item.type)
        && (item.parentId === null || Number.isSafeInteger(item.parentId)))
      && new Set(state.items.map(item => item.id)).size === state.items.length
      && record(state.photos) && Object.values(state.photos).every(photo =>
        typeof photo === 'string' && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(photo))
      && Array.isArray(state.operations) && state.operations.every(entry => record(entry)
        && typeof entry.type === 'string' && typeof entry.at === 'string'
        && Array.isArray(entry.lines))
      && Array.isArray(state.terms) && state.terms.every(term => typeof term === 'string')
      && [null, 'light', 'dark'].includes(state.theme)
      && (state.session === null || (record(state.session) && Array.isArray(state.session.rows)));
  }

  async function loadState() {
    const result = await client.from('warehouse_state')
      .select('revision,state').eq('user_id', userId).maybeSingle();
    if (result.error) throw result.error;
    if (result.data) return result.data;

    const seedResponse = await fetch('./data/initial.json', { cache: 'no-store' });
    if (!seedResponse.ok) throw new Error('Initial JSON unavailable');
    const state = await seedResponse.json();
    const created = await client.from('warehouse_state')
      .insert({ user_id: userId, revision: 0, state })
      .select('revision,state').single();
    if (!created.error) return created.data;

    // Another tab may have created the row at the same time.
    const existing = await client.from('warehouse_state')
      .select('revision,state').eq('user_id', userId).maybeSingle();
    if (existing.error || !existing.data) throw created.error;
    return existing.data;
  }

  function flush() {
    if (savePromise) return savePromise;
    if (!dirty || blocked || !client) return Promise.resolve();
    dirty = false;
    const state = currentState();
    const expected = revision;
    let saved = false;
    savePromise = (async () => {
      try {
        const result = await client.from('warehouse_state')
          .update({ state, revision: expected + 1 })
          .eq('user_id', userId).eq('revision', expected)
          .select('revision').maybeSingle();
        if (result.error) throw result.error;
        if (!result.data) {
          blocked = true;
          throw new Error('Conflict');
        }
        revision = result.data.revision;
        saved = true;
        notify('');
      } catch {
        dirty = true;
        notify(blocked
          ? 'Склад изменён в другой вкладке. Здесь есть несохранённые изменения. Проверьте актуальные данные и обновите страницу.'
          : 'Изменения пока не сохранены. Проверьте подключение и повторите сохранение.', !blocked);
      }
    })().finally(() => {
      savePromise = null;
      if (saved && dirty) queueMicrotask(flush);
    });
    return savePromise;
  }

  function change(key, value) {
    if (!keys.has(key)) throw new Error('Unknown warehouse storage key');
    if ((values.get(key) ?? null) === value) return;
    if (value === null) values.delete(key);
    else values.set(key, value);
    dirty = true;
    queueMicrotask(flush);
  }

  async function openWarehouse(user) {
    userId = user.id;
    try {
      const snapshot = await loadState();
      revision = snapshot.revision;
      applyState(snapshot.state);
      authScreen.hidden = true;
      appShell.hidden = false;
      if (!document.querySelector('script[data-warehouse-app]')) {
        const script = document.createElement('script');
        script.dataset.warehouseApp = 'true';
        script.src = new URL('./js/app.js', document.baseURI).href;
        script.onerror = () => notify('Не удалось загрузить интерфейс склада. Обновите страницу.');
        document.head.appendChild(script);
      }
    } catch {
      showAuthError('Вход выполнен, но данные склада не загрузились. Проверьте настройку таблицы и подключение, затем обновите страницу.');
    }
  }

  authForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!client) return;
    showAuthError('');
    const submit = document.getElementById('auth-submit');
    submit.disabled = true;
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: document.getElementById('auth-email').value.trim(),
        password: document.getElementById('auth-password').value
      });
      if (error) {
        showAuthError('Неверная почта или пароль либо вход недоступен.');
        return;
      }
      await openWarehouse(data.user);
    } catch {
      showAuthError('Не удалось подключиться к сервису входа. Попробуйте ещё раз.');
    } finally {
      submit.disabled = false;
    }
  });

  document.getElementById('auth-signout').addEventListener('click', async () => {
    await flush();
    if (dirty || blocked) return;
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) notify('Не удалось выйти. Попробуйте ещё раз.', true);
    else window.location.reload();
  });

  const importInput = document.getElementById('import-file');
  const fileImportButton = document.getElementById('data-import');
  const localImportButton = document.getElementById('local-import');
  fileImportButton.addEventListener('click', () => importInput.click());

  async function importText(text, button) {
    if (!client || !userId) return;
    button.disabled = true;
    try {
      const parsed = JSON.parse(text);
      const state = parsed.state ?? parsed;
      if (!validImportState(state)) {
        notify('Это не файл данных склада. Выберите data/maket-import.json.', false);
        return;
      }
      const existing = currentState();
      const hasData = existing.items.length || existing.operations.length
        || Object.keys(existing.photos).length;
      const counts = `${state.items.length} позиций, ${state.operations.length} операций, `
        + `${Object.keys(state.photos).length} фото`;
      const question = hasData
        ? `Загрузить ${counts}? Текущие данные этой учётной записи будут заменены.`
        : `Загрузить ${counts} в эту учётную запись?`;
      if (!window.confirm(question)) return;
      await flush();
      if (dirty || blocked) {
        notify('Есть несохранённые изменения. Проверьте их перед импортом.', false);
        return;
      }
      const result = await client.from('warehouse_state')
        .update({ state, revision: revision + 1 })
        .eq('user_id', userId).eq('revision', revision)
        .select('revision').maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) {
        blocked = true;
        notify('Склад изменился в другой вкладке. Обновите страницу перед импортом.', false);
        return;
      }
      window.location.reload();
    } catch (error) {
      console.error('Import failed', error);
      notify('Не удалось загрузить JSON в Supabase. Данные не заменены.', false);
    } finally {
      button.disabled = false;
    }
  }

  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    importInput.value = '';
    if (file) await importText(await file.text(), fileImportButton);
  });

  if (window.location.hostname === '127.0.0.1' && window.location.port === '8766') {
    localImportButton.hidden = false;
    localImportButton.addEventListener('click', async () => {
      localImportButton.disabled = true;
      try {
        const response = await fetch('./local-import', { cache: 'no-store' });
        if (!response.ok) {
          notify('Локальный файл импорта недоступен. Перезапустите start-maket.bat.', false);
          return;
        }
        await importText(await response.text(), localImportButton);
      } catch {
        notify('Не удалось прочитать локальный файл импорта.', false);
      } finally {
        localImportButton.disabled = false;
      }
    });
  }

  retry.addEventListener('click', flush);
  window.addEventListener('beforeunload', event => {
    if (!dirty && !savePromise) return;
    event.preventDefault();
    event.returnValue = '';
  });

  async function start() {
    const config = window.SK_SUPABASE;
    if (!config || !/^https:\/\//.test(config.url) || !config.publishableKey) {
      showAuthError('Макет ещё не подключён к Supabase. Заполните config.js по инструкции в README.md.');
      document.getElementById('auth-submit').disabled = true;
      return;
    }
    if (!window.supabase?.createClient) {
      showAuthError('Не удалось загрузить библиотеку Supabase. Проверьте подключение к интернету.');
      document.getElementById('auth-submit').disabled = true;
      return;
    }
    client = window.supabase.createClient(config.url, config.publishableKey, {
      auth: { storageKey: 'sklad-maket-auth' }
    });
    client.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT' && !authScreen.hidden) return;
      if (event === 'SIGNED_OUT') setTimeout(() => window.location.reload(), 0);
    });
    try {
      const { data, error } = await client.auth.getUser();
      if (error || !data.user) return;
      await openWarehouse(data.user);
    } catch {
      showAuthError('Не удалось проверить вход. Проверьте подключение и обновите страницу.');
    }
  }
  queueMicrotask(start);

  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => change(key, String(value)),
    removeItem: key => change(key, null)
  };
})();
