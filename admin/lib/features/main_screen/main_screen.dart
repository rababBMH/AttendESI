import 'package:admin/features/main_screen/widget/side_bar.dart';
import 'package:flutter/material.dart';

// ── import your pages ──
// import 'pages/etudiant_page.dart';
// import 'pages/tableau_de_bord_page.dart';
// etc.

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MinScreenState();
}

class _MinScreenState extends State<MainScreen> {
  SidebarRoute _currentRoute = SidebarRoute.etudiant;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0F4FF),
      body: Row(
        children: [
          // ✅ Sidebar — always visible, like an AppBar
          AttendESISidebar(
            selectedRoute: _currentRoute,
            onRouteSelected: (route) {
              setState(() => _currentRoute = route);
            },
          ),

          // ✅ Page content — swaps when sidebar is tapped
          Expanded(child: _buildPage(_currentRoute)),
        ],
      ),
    );
  }

  Widget _buildPage(SidebarRoute route) {
    switch (route) {
      case SidebarRoute.tableauDeBord:
        return const _PlaceholderPage(title: 'Tableau de Bord');
      case SidebarRoute.etudiant:
        return const _PlaceholderPage(title: 'Etudiant');
      // return const EtudiantPage(); ← swap when ready
      case SidebarRoute.enseignant:
        return const _PlaceholderPage(title: 'Enseignant');
      case SidebarRoute.serviceScolarite:
        return const _PlaceholderPage(title: 'Service de Scolarité');
      case SidebarRoute.emploiDuTemps:
        return const _PlaceholderPage(title: 'Emploi du Temps');
      case SidebarRoute.exclusions:
        return const _PlaceholderPage(title: 'Exclusions');
      case SidebarRoute.parametres:
        return const _PlaceholderPage(title: 'Paramètres');
      case SidebarRoute.historiqueNotification:
        return const _PlaceholderPage(title: 'Historique de Notification');
    }
  }
}

// ─────────────────────────────────────────────
// Temporary placeholder — replace with real pages
// ─────────────────────────────────────────────

class _PlaceholderPage extends StatelessWidget {
  final String title;
  const _PlaceholderPage({required this.title});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            Icons.insert_drive_file_outlined,
            size: 64,
            color: Colors.blue.shade200,
          ),
          const SizedBox(height: 16),
          Text(
            title,
            style: const TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w700,
              color: Color(0xFF1A1A2E),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Page en cours de construction',
            style: TextStyle(fontSize: 14, color: Colors.grey.shade500),
          ),
        ],
      ),
    );
  }
}
