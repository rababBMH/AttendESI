import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/dashboard/widgets/bar_chart.dart';
import 'package:scolarite/features/dashboard/widgets/dashboard_card.dart';
import 'package:scolarite/features/dashboard/widgets/pie_chart.dart';
import 'package:scolarite/features/profile/cubit/profile_cubit.dart';
import 'package:scolarite/features/profile/cubit/profile_state.dart';
import 'package:shimmer_effect/shimmer_effect.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  // Dashboard Cards
  String valueAbsence = "24";
  String subtitleAbsence = "↑ 12% vs hier";
  String valueJustificatif = "12";
  String subtitleJustificatif = "À traiter";
  String valueTaux = "6.2%";
  String subtitleTaux = "↓ 0.8% vs mois dernier";

  // Bar Chart
  List<String> levels = ["1CS", "2CS"];
  List<List<String>> modulesPerLevel = [
    ["BDD", "Anum", "RES", "SE", "IGL", "ENG", "THL", "Math"], // 1CS
    ["IA", "BDD", "Anum", "RES", "SE", "IGL", "ENG", "THL"], // 2CS
  ];
  List<List<double>> valuesPerLevel = [
    [70, 40, 20, 50, 70, 40, 90, 30], // 1CS
    [80, 40, 20, 50, 70, 40, 90, 30], // 2CS
  ];

  // Pie Chart
  List<String> pieLabels = ["Justifiée", "Non justifiée"];
  List<double> pieValues = [60, 40];
  List<Color> pieColors = [Color(0xff0969BB), Color(0xffBDD7F7)];

  String getFormattedDate() {
    final now = DateTime.now();
    return DateFormat("EEEE d MMMM yyyy", "fr_FR").format(now);
  }

  @override
  void initState() {
    super.initState();
  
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
                    /// Titre + Date
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text("Tableau de Bord", style: AppStyles.blueBBw800),
                        HeightSpace(12),
                        Text(getFormattedDate(), style: AppStyles.grey13w700),
                      ],
                    ),

                   // Nom + Avatar avec BlocConsumer
BlocConsumer<ProfileCubit, ProfileState>(
  listener: (context, state) {
    if (state is ProfileErrorState) {
      ShowSnackBar.showAnimatedSnackDialog(
        context: context,
        message: state.error,
        type: AnimatedSnackBarType.error,
      );
    }
  },
  builder: (context, state) {
    final isLoading = state is ProfileLoadingState;
    final profile = state is ProfileSuccessState ? state.profile : null;

    return Row(
      children: [
        // Nom complet
        isLoading
            ? Container(
                width: 160.w,
                height: 30.h,
                child: ShimmerEffect(
                  baseColor: Colors.grey[300]!,
                  highlightColor: Colors.grey[350]!,
                  child: Container(
                    decoration: BoxDecoration(
                      color: Colors.grey[300],
                      borderRadius: BorderRadius.circular(8.r),
                    ),
                  ),
                ),
              )
            : Text(
                profile?.nom_complet ?? "Utilisateur",
                style: AppStyles.blueDBw800,
              ),

        WidthSpace(8),

        // Avatar avec shimmer
        isLoading
            ? ShimmerEffect(
                baseColor: Colors.grey[300]!,
                highlightColor: Colors.grey[350]!,
                child: Container(
                  width: 70.r,
                  height: 70.r,
                  decoration: BoxDecoration(
                    color: Colors.grey[300],
                    shape: BoxShape.circle,
                  ),
                ),
              )
            : CircleAvatar(
                radius: 35.r,
                backgroundColor: const Color(0xFFDDE6F5),
                child: ClipOval(
                  child: Image.asset(
                    Images.profile,
                    fit: BoxFit.cover,
                  ),
                ),
              ),
      ],
    );
  },
),
                  ],
                ),

                HeightSpace(60),

                /// DASHBOARD CARDS
                Padding(
                  padding: EdgeInsets.only(left: 60.w, right: 60.w),
                  child: DashboardCards(
                    valueAbsence: valueAbsence,
                    subtitleAbsence: subtitleAbsence,
                    valueJustificatif: valueJustificatif,
                    subtitleJustificatif: subtitleJustificatif,
                    valueTaux: valueTaux,
                    subtitleTaux: subtitleTaux,
                  ),
                ),

                HeightSpace(60),

                /// GRAPHS
                Padding(
                  padding: EdgeInsets.only(left: 30.w, right: 30.w),
                  child: Row(
                    children: [
                      Expanded(
                        flex: 4,
                        child: AbsenceBarChart(
                          levels: levels,
                          modulesPerLevel: modulesPerLevel,
                          valuesPerLevel: valuesPerLevel,
                        ),
                      ),
                      WidthSpace(60),
                      Expanded(
                        flex: 3,
                        child: AbsencePieChart(
                          sessions: ["Normale", "Examen"],
                          labelsPerSession: [
                            ["Justifiée", "Non justifiée"],
                            ["Justifiée", "Non justifiée"],
                          ],
                          valuesPerSession: [
                            [30, 70], // Normale
                            [90, 10], // Examen
                          ],
                          colorsPerSession: [
                            [Color(0xff0969BB), Color(0xffBDD7F7)],
                            [Color(0xff0969BB), Color(0xffBDD7F7)],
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
