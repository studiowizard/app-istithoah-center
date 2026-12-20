import 'package:flutter/material.dart';

import 'core/api_client.dart';
import 'core/theme.dart';
import 'features/auth/login_page.dart';
import 'features/beranda/beranda_page.dart';
import 'features/jadwal/jadwal_page.dart';
import 'features/kartu/kartu_page.dart';
import 'features/profil/profil_page.dart';
import 'features/rapor/rapor_page.dart';
import 'features/sholat/sholat_page.dart';
import 'features/tagihan/tagihan_page.dart';

void main() => runApp(const IstithoahApp());

class IstithoahApp extends StatefulWidget {
  const IstithoahApp({super.key});
  @override
  State<IstithoahApp> createState() => _IstithoahAppState();
}

class _IstithoahAppState extends State<IstithoahApp> {
  final _api = ApiClient();
  bool? _loggedIn;
  int _index = 0;

  @override
  void initState() {
    super.initState();
    _api.token().then((t) => setState(() => _loggedIn = t != null));
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Istithoah Center',
      theme: buildAppTheme(),
      home: _loggedIn == null
          ? const Scaffold(body: Center(child: CircularProgressIndicator()))
          : !_loggedIn!
              ? LoginPage(api: _api, onLoggedIn: () => setState(() => _loggedIn = true))
              : _shell(),
    );
  }

  Widget _shell() {
    final pages = [
      BerandaPage(api: _api),
      JadwalPage(api: _api),
      RaporPage(api: _api),
      KartuPage(api: _api),
      TagihanPage(api: _api),
      SholatPage(api: _api),
      ProfilPage(api: _api, onLogout: () => setState(() => _loggedIn = false)),
    ];
    const titles = ['Beranda', 'Jadwal', 'Rapor', 'Kartu Saya', 'Tagihan', 'Jadwal Sholat', 'Profil'];
    return Scaffold(
      appBar: AppBar(title: Text('Istithoah Center — ${titles[_index]}')),
      body: pages[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home), label: 'Beranda'),
          NavigationDestination(icon: Icon(Icons.event), label: 'Jadwal'),
          NavigationDestination(icon: Icon(Icons.assessment), label: 'Rapor'),
          NavigationDestination(icon: Icon(Icons.badge), label: 'Kartu'),
          NavigationDestination(icon: Icon(Icons.receipt_long), label: 'Tagihan'),
          NavigationDestination(icon: Icon(Icons.mosque), label: 'Sholat'),
          NavigationDestination(icon: Icon(Icons.person), label: 'Profil'),
        ],
      ),
    );
  }
}
