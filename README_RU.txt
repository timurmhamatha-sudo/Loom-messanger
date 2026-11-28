LOOM — Expo + Supabase starter
РЕГИСТРАЦИЯ ТОЛЬКО ПО @USERNAME И ПАРОЛЮ. EMAIL И НОМЕР ТЕЛЕФОНА ПОЛЬЗОВАТЕЛЮ НЕ НУЖНЫ.

ВАЖНО ДЛЯ ТЕКУЩЕГО ПРОЕКТА:
- В Supabase функция была опубликована под техническим адресом quick-service. Приложение уже настроено вызывать quick-service. Не переименовывай slug без изменения App.js.
- SQL-таблица profiles уже создана в твоём проекте. Не запускай повторно supabase_schema.sql из этого архива: это альтернативный шаблон схемы.

В комплекте:
- экран регистрации: имя, @username, пароль;
- вход по @username и паролю;
- тёмный интерфейс по мотивам присланного изображения;
- начальный экран чатов и «Избранное»;
- Supabase Edge Function для серверного создания аккаунта.

КАК РАБОТАЕТ РЕГИСТРАЦИЯ:
Supabase Auth технически использует email-идентификатор. Приложение генерирует
внутренний адрес вида username@login.loom.invalid. Пользователь его не вводит
и не видит. Создание аккаунта делает серверная функция с service_role key.
Секретный ключ хранится только на сервере и НИКОГДА не помещается в приложение.

НАСТРОЙКА:
1. Создай проект на https://supabase.com
2. В панели проекта найди Project URL и Publishable key (не secret/service_role).
3. Файл .env уже включён в этот архив. В нём уже заполнен Publishable key. Останется вписать только Project URL:
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
4. В Supabase -> SQL Editor выполни supabase_schema.sql.
5. Установи Supabase CLI и войди:
   npx supabase login
   npx supabase link --project-ref ТВОЙ_PROJECT_REF
6. Разверни серверную функцию:
   npx supabase functions deploy register-username
   Проверь в Supabase Dashboard -> Edge Functions -> Secrets, что доступны
   SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY. Секретный ключ должен быть только
   в Secrets на стороне Supabase.
7. Установи зависимости и запусти:
   npm install
   npx expo start

APK:
   npm install -g eas-cli
   eas login
   eas build:configure
   eas build -p android --profile preview
После завершения EAS выдаст ссылку на APK.
Официальная инструкция: https://docs.expo.dev/build-reference/apk/

ОГРАНИЧЕНИЯ:
- Это исходный стартовый каркас, не опубликованный и не запущенный мессенджер.
- Реальные личные/групповые сообщения, добавление контактов, фотографии,
  звонки, push-уведомления и полноценные настройки ещё не реализованы.
- При регистрации без email/телефона нет стандартного восстановления пароля.
  Перед реальным запуском нужно добавить отдельный защищённый процесс восстановления.
- Для публичного запуска добавь rate limiting/защиту от автоматических регистраций
  и проверь безопасность серверной функции.
- Не отправляй никому пароль и секретный service_role key.
