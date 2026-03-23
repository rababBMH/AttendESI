import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:prof/core/assets/images.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/styling/app_colors.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/utils/snack_bar.dart';
import 'package:prof/core/widgets/spacing.dart';

import 'package:prof/features/home/cubit/profile_cubit.dart';
import 'package:prof/features/home/cubit/profile_state.dart';
import 'package:prof/features/home/widgets/absence_module_card.dart';
import 'package:shimmer_effect/shimmer_effect.dart';

class Home extends StatefulWidget {
  const Home({super.key});

  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  static const List<Map<String, dynamic>> _fakeModules = [
    {
      'matiere': 'Algorithmique',
      'niveau': '4 ème année',
      'specialite': 'IASD',
      'groupe': 'groupe 01',
      'tauxTotal': 40.0,
      'tauxJustifie': 20.0,
    },
    {
      'matiere': 'Base de donnee',
      'niveau': '4 ème année',
      'specialite': 'IASD',
      'groupe': 'groupe 01',
      'tauxTotal': 40.0,
      'tauxJustifie': 20.0,
    },
    {
      'matiere': 'Réseaux',
      'niveau': '3 ème année',
      'specialite': 'IASD',
      'groupe': 'groupe 02',
      'tauxTotal': 60.0,
      'tauxJustifie': 55.0,
    },
    {
      'matiere': 'Systèmes d\'exploitation',
      'niveau': '3 ème année',
      'specialite': 'IASD',
      'groupe': 'groupe 01',
      'tauxTotal': 30.0,
      'tauxJustifie': 10.0,
    },
    {
      'matiere': 'Mathématiques',
      'niveau': '2 ème année',
      'specialite': 'IASD',
      'groupe': 'groupe 03',
      'tauxTotal': 75.0,
      'tauxJustifie': 60.0,
    },
  ];
  @override
  void initState() {
    super.initState();

    final profileState = context.read<ProfileCubit>().state;
    if (profileState is! ProfileSuccessState) {
      context.read<ProfileCubit>().refreshProfile();
    }
  }
  /* final absenceState = context.read<AbsenceCubit>().state;
    if (absenceState is! AbsenceSuccessState) {
      context.read<AbsenceCubit>().getAbsences();
    }
  }
  

  Future<void> _refreshAbsences() async {
    await context.read<AbsenceCubit>().getAbsences();
  }
  */

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: BlocConsumer<ProfileCubit, ProfileState>(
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
            return Column(
              children: [
                Padding(
                  padding: EdgeInsets.symmetric(
                    horizontal: 20.w,
                    vertical: 16.h,
                  ),
                  child: Row(
                    children: [
                      isLoading
                          ? _ShimmerCircle(radius: 24.r)
                          : InkWell(
                              onTap: () {
                                if (profile == null) return;
                                context.push(
                                  AppRoutes.profileScreen,
                                  extra: {
                                    'nom': profile.nom,
                                    'prenom': profile.prenom,
                                    'willayaNaiss': profile.willayaNaiss,
                                    'dateNaissance': profile.dateNaissance,
                                    'description': profile.description,
                                  },
                                );
                              },
                              child: CircleAvatar(
                                radius: 24.r,
                                backgroundColor: const Color(0xFFDDE6F5),
                                child: Image.asset(Images.profile),
                              ),
                            ),
                      WidthSpace(12),

                      isLoading
                          ? _ShimmerBox(width: 130.w, height: 14.h)
                          : Text(
                              profile != null
                                  ? "${profile.prenom} ${profile.nom}"
                                  : "---",
                              style: AppStyles.black15w600.copyWith(
                                color: const Color(0xFF123A7A),
                              ),
                            ),

                      const Spacer(),
                      InkWell(
                        onTap: () {
                          context.push(AppRoutes.notification);
                        },
                        child: Stack(
                          children: [
                            Icon(
                              Icons.notifications_outlined,
                              size: 28.sp,
                              color: AppColors.blueColorA,
                            ),
                            Positioned(
                              right: 0,
                              top: 0,
                              child: Container(
                                width: 8.w,
                                height: 8.w,
                                decoration: const BoxDecoration(
                                  color: Colors.red,
                                  shape: BoxShape.circle,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),

                Padding(
                  padding: EdgeInsets.symmetric(horizontal: 20.w),
                  child: Container(
                    width: double.infinity,
                    padding: EdgeInsets.symmetric(
                      horizontal: 19.w,
                      vertical: 16.h,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF2F7FC),
                      borderRadius: BorderRadius.circular(14.r),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          "Aujourd'huit:",
                          style: AppStyles.black15w600.copyWith(
                            fontSize: 20.sp,
                          ),
                        ),
                        HeightSpace(2),
                        Text(
                          DateFormat(
                            "EEEE, dd MMMM",
                            "fr_FR",
                          ).format(DateTime.now()),
                          style: AppStyles.grey16w500,
                        ),
                      ],
                    ),
                  ),
                ),

                HeightSpace(14),

                Padding(
                  padding: EdgeInsets.symmetric(horizontal: 20.w),
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      "Taux de présence:",
                      style: AppStyles.black15w700.copyWith(fontSize: 16.sp),
                    ),
                  ),
                ),
                HeightSpace(20),
                Expanded(
                  child: ListView.builder(
                    physics: const BouncingScrollPhysics(),
                    padding: EdgeInsets.symmetric(horizontal: 25.w),
                    itemCount: _fakeModules.length,
                    itemBuilder: (context, index) {
                      final module = _fakeModules[index];
                      return Padding(
                        padding: EdgeInsets.only(bottom: 18.h),
                        child: ModuleAbsenceCard(
                          moduleName: module['matiere'],
                          totalAbsencePercent: module['tauxTotal'],
                          justifiedPercent: module['tauxJustifie'],
                          niveau: module['niveau'],
                          specialite: module['specialite'],
                          groupe: module['groupe'],
                        ),
                      );
                    },
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _ShimmerCircle extends StatelessWidget {
  final double radius;
  const _ShimmerCircle({required this.radius});

  @override
  Widget build(BuildContext context) {
    return ShimmerEffect(
      baseColor: AppColors.lightGreyColor,
      highlightColor: AppColors.lightGreyColor,
      child: CircleAvatar(
        radius: radius,
        backgroundColor: AppColors.lightGreyColor,
      ),
    );
  }
}

class _ShimmerBox extends StatelessWidget {
  final double width;
  final double height;
  const _ShimmerBox({required this.width, required this.height});

  @override
  Widget build(BuildContext context) {
    return ShimmerEffect(
      baseColor: AppColors.lightGreyColor,
      highlightColor: AppColors.lightGreyColor,
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: Colors.grey[300],
          borderRadius: BorderRadius.circular(4.r),
        ),
      ),
    );
  }
}

class _LegendItem extends StatelessWidget {
  final Color color;
  final String label;

  const _LegendItem({required this.color, required this.label});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 14.w,
          height: 8.h,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(3.r),
          ),
        ),
        WidthSpace(8),
        Text(
          label,
          style: TextStyle(fontSize: 11.sp, color: Colors.black87),
        ),
      ],
    );
  }
}
