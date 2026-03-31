import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/dashboard/cubit/bar_cubit.dart';
import 'package:scolarite/features/dashboard/cubit/cards_cubit.dart';
import 'package:scolarite/features/dashboard/cubit/cards_state.dart';
import 'package:scolarite/features/dashboard/cubit/pie_cubit.dart';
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
    context.read<CardsCubit>().getDashboard();

    final profileState = context.read<ProfileCubit>().state;
    String defaultNiveau = "1CS"; // valeur par défaut au cas où
    if (profileState is ProfileSuccessState) {
      // On prend le premier niveau autorisé du cycle supérieur
      if ((profileState.profile.niveauxAutorises ?? []).isNotEmpty) {
        defaultNiveau = profileState.profile.niveauxAutorises!.first;
      }
    }
    context.read<BarCubit>().getGraphiqueAbsences(niveau: defaultNiveau);

    context.read<PieCubit>().refresh();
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
                        final profile = state is ProfileSuccessState
                            ? state.profile
                            : null;
                        return Row(
                          children: [
                            // Nom complet avec shimmer
                            isLoading
                                ? SizedBox(
                                    width: 160.w,
                                    height: 30.h,
                                    child: ShimmerEffect(
                                      baseColor: Color(0xFFDCE8F7),
                                      highlightColor: Color(0xFFBFD4F2),
                                      child: Container(
                                        decoration: BoxDecoration(
                                          color: Color(0xFFDCE8F7),
                                          borderRadius: BorderRadius.circular(
                                            8.r,
                                          ),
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
                                    baseColor: Color(0xFFDCE8F7),
                                    highlightColor: Color(0xFFBFD4F2),
                                    child: Container(
                                      width: 70.r,
                                      height: 70.r,
                                      decoration: BoxDecoration(
                                        color: Color(0xFFDCE8F7),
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

                Expanded(
                  child: SingleChildScrollView(
                    child: Column(
                      children: [
                        /// DASHBOARD CARDS
                        Padding(
                          padding: EdgeInsets.only(left: 50.w, right: 50.w),
                          child: BlocConsumer<CardsCubit, CardsState>(
                            listener: (context, state) {
                              if (state is CardsErrorState) {
                                ShowSnackBar.showAnimatedSnackDialog(
                                  context: context,
                                  message: state.error,
                                  type: AnimatedSnackBarType.error,
                                );
                              }
                            },
                            builder: (context, state) {
                              if (state is CardsLoadingState) {
                                // Shimmer pour les cards
                                return ShimmerEffect(
                                  baseColor: Color(
                                    0xFFDCE8F7,
                                  ), // couleur de fond clair
                                  highlightColor: Color(
                                    0xFFBFD4F2,
                                  ), // surlignage subtil
                                  child: Row(
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    children: [
                                      // Card Absence
                                      Container(
                                        width: 250.w,
                                        height: 160.h,
                                        decoration: BoxDecoration(
                                          color: Color(0xFFDCE8F7),
                                          borderRadius: BorderRadius.circular(
                                            12.r,
                                          ),
                                        ),
                                      ),
                                      // Card Justificatif
                                      Container(
                                        width: 250.w,
                                        height: 160.h,
                                        decoration: BoxDecoration(
                                          color: Color(0xFFDCE8F7),
                                          borderRadius: BorderRadius.circular(
                                            12.r,
                                          ),
                                        ),
                                      ),
                                      // Card Taux
                                      Container(
                                        width: 250.w,
                                        height: 160.h,
                                        decoration: BoxDecoration(
                                          color: Color(0xFFDCE8F7),
                                          borderRadius: BorderRadius.circular(
                                            12.r,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                );
                              }

                              if (state is CardsSuccessState) {
                                final data = state.cards;

                                return DashboardCards(
                                  valueAbsence:
                                      "${data.absencesAujourdhui ?? 0}",
                                  subtitleAbsence: data.variationHier ?? "",
                                  valueJustificatif:
                                      "${data.justificatifsEnAttente ?? 0}",
                                  subtitleJustificatif: "À traiter",
                                  valueTaux: data.tauxAbsenceGlobal ?? "",
                                  subtitleTaux: data.variationMois ?? "",
                                );
                              }

                              return SizedBox(height:160.h);
                            },
                          ),
                        ),

                        HeightSpace(80),

                        /// GRAPHS
                        Padding(
                          padding: EdgeInsets.only(left: 50.w, right: 50.w),
                          child: Row(
                            children: [
                              Expanded(flex: 3, child: AbsenceBarChart()),
                              WidthSpace(100),
                              Expanded(
                                flex: 3,
                                child: AbsencePieChart(
                                  sessions: ["Normale", "Examen"],
                                  labelsPerSession: [
                                    ["Justifiée", "Non justifiée"],
                                    ["Justifiée", "Non justifiée"],
                                  ],
                                  valuesPerSession: [],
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
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
