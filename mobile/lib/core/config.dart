/// Konfigurasi aplikasi. Base URL dapat diganti saat build:
/// flutter run --dart-define=API_BASE_URL=https://app.istithoahcenter.my.id/api/v1
class AppConfig {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://app.istithoahcenter.my.id/api/v1',
  );
}
