import 'package:flutter/material.dart';

/// Tema hijau emerald–emas Istithoah Center.
ThemeData buildAppTheme() {
  const emerald = Color(0xFF065F46);
  const gold = Color(0xFFC9A227);
  final scheme = ColorScheme.fromSeed(seedColor: emerald).copyWith(
    primary: emerald,
    secondary: gold,
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    appBarTheme: const AppBarTheme(
      backgroundColor: emerald,
      foregroundColor: Colors.white,
    ),
  );
}
