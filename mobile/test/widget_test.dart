import 'package:flutter_test/flutter_test.dart';
import 'package:istithoah_center/core/config.dart';

void main() {
  test('base URL API bawaan menunjuk app.istithoahcenter.my.id', () {
    expect(AppConfig.apiBaseUrl, contains('app.istithoahcenter.my.id'));
  });
}
