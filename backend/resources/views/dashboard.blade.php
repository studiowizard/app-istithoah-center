<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Istithoah Center — Dashboard</title>
<link rel="stylesheet" href="/css/dashboard.css?v=1">
</head>
<body>
<div id="app"><p class="empty">Memuat…</p></div>
<script>
window.IC_CONFIG = {
  googleClientId: @json(config('istithoah.google.client_id')),
  appUrl: @json(config('app.url')),
};
</script>
<script src="/js/dashboard.js?v=1"></script>
</body>
</html>
