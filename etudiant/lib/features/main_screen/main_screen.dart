import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/features/home/home.dart';
import 'package:etudiant/features/justificatifs/cubit/justificatifs_cubit.dart';
import 'package:etudiant/features/justificatifs/justificatifs.dart';
import 'package:etudiant/features/planning/planning_screen.dart';
import 'package:etudiant/features/home/cubit/profile_cubit.dart';
import 'package:etudiant/features/settings/settings_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    return MultiBlocProvider(
      providers: [
        BlocProvider(create: (context) => sl<ProfileCubit>()..getProfile()),
        BlocProvider(create: (context) => sl<JustificatifsCubit>()),
      ],
      child: Scaffold(
        body: IndexedStack(
          index: currentIndex,
          children: const [
            Home(),
            Justificatifs(),
            PlanningScreen(),
            SettingsScreen(),
          ],
        ),
        bottomNavigationBar: BottomNavigationBar(
          type: BottomNavigationBarType.fixed,
          backgroundColor: AppColors.greyColor,
          selectedItemColor: AppColors.blueColorA,
          selectedLabelStyle: AppStyles.blueA15w500,
          unselectedItemColor: AppColors.blueColorA,
          unselectedLabelStyle: AppStyles.blueA15w500.copyWith(fontSize: 13.sp),
          elevation: 1,
          currentIndex: currentIndex,
          onTap: (index) {
            setState(() {
              currentIndex = index;
            });
          },
          items: const [
            BottomNavigationBarItem(
              icon: Icon(Icons.home_outlined, size: 32),
              activeIcon: Icon(Icons.home, size: 33),
              label: 'Accueil',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.description_outlined, size: 32),
              activeIcon: Icon(Icons.description, size: 33),
              label: 'Justificatifs',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.calendar_month_outlined, size: 32),
              activeIcon: Icon(Icons.calendar_month, size: 33),
              label: 'Planning',
            ),
            BottomNavigationBarItem(
              icon: Icon(Icons.settings_outlined, size: 32),
              activeIcon: Icon(Icons.settings, size: 33),
              label: 'Paramètres',
            ),
          ],
        ),
      ),
    );
  }
}
