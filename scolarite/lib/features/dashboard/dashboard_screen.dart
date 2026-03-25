import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/dashboard/widgets/bar_chart.dart';
import 'package:scolarite/features/dashboard/widgets/dashboard_card.dart';
import 'package:scolarite/features/dashboard/widgets/pie_chart.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  // 🔹 Variables dynamiques
  String firstName = "Djamel";
  String lastName = "Bensaber";
  String getFormattedDate() {
    final now = DateTime.now();
    return DateFormat("EEEE d MMMM yyyy", "fr_FR").format(now);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: Column(
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    /// 🔵 LEFT SIDE (Titre + Date)
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text("Tableau de Bord", style: AppStyles.blueBBw800),
                        HeightSpace(12),
                        Text(getFormattedDate(), style: AppStyles.grey13w700),
                      ],
                    ),

                    /// 🔵 RIGHT SIDE (Nom + Avatar)
                    InkWell(
                      onTap: () {
                        // action profile
                      },
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Padding(
                            padding: EdgeInsets.all(20.sp),
                            child: Text(
                              '$firstName '
                              ' $lastName',
                              style: AppStyles.blueDBw800,
                            ),
                          ),

                          WidthSpace(4),
                          Container(
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withOpacity(0.2),
                                  blurRadius: 2,
                                  offset: Offset(1, 3),
                                ),
                              ],
                            ),
                            child: CircleAvatar(
                              radius: 35.r,
                              backgroundColor: const Color(0xFFDDE6F5),
                              child: ClipOval(
                                child: Image.asset(
                                  Images.profile,
                                  fit: BoxFit.cover,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ), // espace entre le header et les cartes
                  ],
                ),
                HeightSpace(60), // espace entre le header et les cartes
                /// 🔵 DASHBOARD CARDS
                Padding(
                  padding:  EdgeInsets.only(left: 30.w,right: 30.w),
                  child: DashboardCards(
                    data: [
                      {"value": "24", "subtitle": "↑ 12% vs hier"},
                      {"value": "12", "subtitle": "À traiter"},
                      {"value": "6.2%", "subtitle": "↓ 0.8% vs mois dernier"},
                    ],
                  ),
                ),
                HeightSpace(60),
                Padding(
                  padding:  EdgeInsets.only(left: 20.w,right: 20.w),
                  child: Row(
                    children: [
                      Expanded(
                        child: AbsenceBarChart(
                          levels: [
                            LevelData(
                              id: "1CS",
                              label: "1CS",
                              modules: [
                                ModuleAbsence(module: "BDD", value: 70),
                                ModuleAbsence(module: "Anum", value: 40),
                                ModuleAbsence(module: "RES", value: 20),
                                ModuleAbsence(module: "SE", value: 50),
                                ModuleAbsence(module: "IGL", value: 70),
                                ModuleAbsence(module: "ENG", value: 40),
                                ModuleAbsence(module: "THL", value: 90),
                                ModuleAbsence(module: "Math", value: 30),
                              ],
                            ),
                            LevelData(
                              id: "2CS",
                              label: "2CS",
                              modules: [ModuleAbsence(module: "IA", value: 80)],
                            ),
                          ],
                        ),
                      ),
                      WidthSpace(60),
                      Expanded(
                        child: AbsencePieChart(
                          data: [
                            PieData(
                              label: "Justifiée",
                              value: 60,
                              color: Color(0xff0969BB),
                            ),
                            PieData(
                              label: "Non justifiée",
                              value: 40,
                              color: Color(0xffBDD7F7),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
