import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'widgets/header_card.dart';
import 'widgets/absence_grid.dart';
import 'widgets/legend_card.dart';

class Home extends StatefulWidget {
  const Home({super.key});

  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  // Dynamic user data
  final String userName = "Boumahdi";
  final String userPrenom = "Rabab";
  final String userGroup = "05";

  // Dynamic absence data
  final List<Map<String, dynamic>> absenceModules = [
    {"module": "SE 1", "justified": 10.0, "unjustified": 10.0},
    {"module": "BDD", "justified": 40.0, "unjustified": 40.0},
    {"module": "RES 1", "justified": 40.0, "unjustified": 0.0},
    {"module": "RO", "justified": 80.0, "unjustified": 20.0},
    {"module": "IGL", "justified": 40.0, "unjustified": 20.0},
    {"module": "THL", "justified": 0.0, "unjustified": 40.0},
    {"module": "IGL", "justified": 40.0, "unjustified": 20.0},
    {"module": "THL", "justified": 0.0, "unjustified": 40.0},
  ];

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            HeaderCard(
              userName: userName,
              userPrenom: userPrenom,
              userGroup: userGroup,
            ),
            HeightSpace(40),
            Expanded(
              child: ListView(
                children: [
                  Text(
                    "Taux d'absence par module:",
                    style: AppStyles.black15w700.copyWith(
                      color: const Color(0xFF3C3F44),
                    ),
                  ),
                  HeightSpace(16),
                  AbsenceGrid(modules: absenceModules),
                  HeightSpace(16),
                  Align(
                    alignment: Alignment.centerRight,
                    child: const LegendCard(),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
