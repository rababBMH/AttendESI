import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:scolarite/core/navigation/app_routes.dart';
import 'package:scolarite/core/styling/app_colors.dart';
import 'package:scolarite/core/utils/service_locator.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/absences/absences_screen.dart';
import 'package:scolarite/features/absences/cubit/absences_cubit.dart';
import 'package:scolarite/features/absences/cubit/absences_validate_cubit.dart';
import 'package:scolarite/features/absences/cubit/filtre_cubit.dart';
import 'package:scolarite/features/contact_admin/contact_admin_screen.dart';
import 'package:scolarite/features/dashboard/dashboard_screen.dart';
import 'package:scolarite/features/historique_notification/cubit/notif_cubit.dart';
import 'package:scolarite/features/historique_notification/historique_notification_screen.dart';
import 'package:scolarite/features/justificatifs/cubit/deaitls_cubit.dart';
import 'package:scolarite/features/justificatifs/cubit/justificatif_cubit.dart';
import 'package:scolarite/features/justificatifs/justicatifs_screen.dart';
import 'package:scolarite/features/main_screen/cubit/logout_cubit.dart';
import 'package:scolarite/features/main_screen/cubit/logout_state.dart';
import 'package:scolarite/features/modifier_absences/cubit/absence_modif_cubit.dart';
import 'package:scolarite/features/modifier_absences/cubit/modif_liste_cubit.dart';
import 'package:scolarite/features/modifier_absences/cubit/modifier_cubit.dart';
import 'package:scolarite/features/modifier_absences/modifier_absence_screen.dart';
import 'package:scolarite/features/planning/cubit/exam_cubit.dart';
import 'package:scolarite/features/planning/cubit/planning_cubit.dart';
import 'package:scolarite/features/planning/planning_screen.dart';
import 'package:scolarite/features/profile/profile_screen.dart';

class MainScreen extends StatefulWidget {
  final int initialIndex;
  const MainScreen({super.key, this.initialIndex = 0});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  late int selectedIndex;

  @override
  void initState() {
    super.initState();
    selectedIndex = widget.initialIndex;
  }

  final List<String> menuItems = [
    "Tableau de Bord",
    "Justificatifs",
    "Planning",
    "Absences",
    "Modifier Absence",
    "Profil",
    "Contacter Admin",
    "Historique de Notifications",
  ];

  final List<String> menuImages = [
    "assets/icons/dashboard.png",
    "assets/icons/document.png",
    "assets/icons/calendar.png",
    "assets/icons/absence.png",
    "assets/icons/modifier.png",
    "assets/icons/user.png",
    "assets/icons/mail.png",
    "assets/icons/historique.png",
  ];

  Widget getPage() {
    switch (selectedIndex) {
      case 0:
        return DashboardScreen();
      case 1:
        return MultiBlocProvider(
          providers: [
            BlocProvider(
              create: (_) => sl<JustificatifsCubit>()..fetchAllJustificatifs(),
            ),
            BlocProvider(create: (_) => sl<JustificatifDetailsCubit>()),
          ],
          child: JusticatifsScreen(),
        );

      case 2:
        return MultiBlocProvider(
          providers: [
            BlocProvider(create: (_) => sl<PlanningCubit>()),
            BlocProvider(create: (_) => sl<ExamCubit>()),
          ],
          child: PlanningScreen(),
        );
      case 3:
        return MultiBlocProvider(
          providers: [
            BlocProvider(create: (_) => sl<FiltreCubit>()..getFiltres()),
            BlocProvider(create: (_) => sl<AbsenceCubit>()),
            BlocProvider(create: (_) => sl<AbsencesValidateCubit>()),
          ],
          child: AbsencesScreen(),
        );

      case 4:
        return MultiBlocProvider(
          providers: [
            BlocProvider(create: (_) => sl<AbsenceModifCubit>()),
            BlocProvider(create: (_) => sl<ModifListeCubit>()),
            BlocProvider(create: (_) => sl<ModifierCubit>()),
          ],
          child: ModifierAbsenceScreen(),
        );
      case 5:
        return ProfileScreen();
      case 6:
        return ContactAdminScreen();
      case 7:
        return BlocProvider(
          create: (context) => sl<NotifCubit>()..getNotifications(),
          child: HistoriqueNotificationScreen(),
        );
      default:
        return const Center(child: Text("Page"));
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) {
        if (selectedIndex != 0) {
          setState(() {
            selectedIndex = 0;
          });
        } else {
          if (!kIsWeb) {
            SystemNavigator.pop(); // ✅ mobile uniquement
          } else {
            context
                .read<LogoutCubit>()
                .logout(); // ✅ Web: déconnexion et navigation vers login
          }
        }
      },
      child: Scaffold(
        backgroundColor: const Color(0xffFAFCFE),
        body: BlocProvider<LogoutCubit>(
          create: (context) => sl<LogoutCubit>(),
          child: BlocConsumer<LogoutCubit, LogoutState>(
            listener: (context, state) {
              if (state is LogoutSuccessState) {
                ShowSnackBar.showAnimatedSnackDialog(
                  context: context,
                  message: state.message,
                  type: AnimatedSnackBarType.success,
                );
                context.goNamed(AppRoutes.login);
              }
              if (state is LogoutErrorState) {
                ShowSnackBar.showAnimatedSnackDialog(
                  context: context,
                  message: state.error,
                  type: AnimatedSnackBarType.error,
                );
              }
            },
            builder: (BuildContext context, LogoutState state) {
              return Row(
                children: [
                  // SIDEBAR
                  Container(
                    width: 250.w,
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [Color(0xFFDCE8F7), Color(0xFFBFD4F2)],
                        begin: Alignment.topRight,
                        end: Alignment.bottomLeft,
                      ),
                    ),
                    child: Column(
                      children: [
                        HeightSpace(50),
                        // Title
                        ShaderMask(
                          shaderCallback: (bounds) => const LinearGradient(
                            colors: [Color(0xFF96BAE4), Color(0xFF0969BB)],
                            begin: Alignment.centerLeft,
                            end: Alignment.centerRight,
                          ).createShader(bounds),
                          child: Text(
                            "Service de scolarité",
                            style: GoogleFonts.poppins(
                              fontSize: 18.sp,
                              fontWeight: FontWeight.w700, // Bold
                              color: Colors.white,
                            ),
                          ),
                        ),
                        HeightSpace(50),
                        Divider(color: AppColors.whiteColor, thickness: 1.w),
                        HeightSpace(10),

                        // MENU
                        Expanded(
                          child: ListView.builder(
                            itemCount: menuItems.length,
                            itemBuilder: (context, index) {
                              final isSelected = selectedIndex == index;

                              return Padding(
                                padding: EdgeInsets.all(2.w),

                                child: InkWell(
                                  borderRadius: BorderRadius.circular(12.r),
                                  onTap: () {
                                    setState(() {
                                      selectedIndex = index;
                                    });
                                    context.go('/mainScreen?tab=$index');
                                  },
                                  child: Padding(
                                    padding: EdgeInsets.only(left: 10.w),
                                    child: Container(
                                      width: 270.w,
                                      height: 55.h,
                                      padding: EdgeInsets.symmetric(
                                        horizontal: 15.w,
                                        vertical: 10.h,
                                      ),
                                      decoration: BoxDecoration(
                                        color: isSelected
                                            ? Color(0xff6095E8)
                                            : Colors.transparent,
                                        borderRadius: BorderRadius.circular(
                                          11.r,
                                        ),
                                      ),
                                      child: Row(
                                        children: [
                                          Image.asset(
                                            menuImages[index],
                                            width: 22.w,
                                            height: 22.h,
                                            color: AppColors.black45,
                                          ),
                                          WidthSpace(12),
                                          Text(
                                            menuItems[index],
                                            style: GoogleFonts.poppins(
                                              fontSize: 12.sp,
                                              fontWeight: FontWeight.w700,
                                              color: AppColors.black45,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
                        Divider(color: AppColors.whiteColor, thickness: 1.5.w),
                        HeightSpace(20),
                        // LOGOUT
                        Padding(
                          padding: EdgeInsets.only(bottom: 100.h, left: 30.w),
                          child: InkWell(
                            onTap: state is LogoutLoadingState
                                ? null
                                : () {
                                    context.read<LogoutCubit>().logout();
                                  },
                            child: Row(
                              children: [
                                Icon(
                                  Icons.logout_rounded,
                                  color: AppColors.red,
                                ),
                                WidthSpace(10),
                                Text(
                                  "Déconnexion",
                                  style: TextStyle(
                                    color: AppColors.red,
                                    fontWeight: FontWeight.w700,
                                    fontSize: 14.sp,
                                    fontFamily: 'Inter',
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // CONTENT AREA
                  Expanded(child: Container(child: getPage())),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}
