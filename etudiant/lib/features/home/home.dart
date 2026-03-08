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
  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const HeaderCard(),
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
                  const AbsenceGrid(),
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
