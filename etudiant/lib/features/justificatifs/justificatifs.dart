import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/Bottons.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/justificatifs/cubit/justificatifs_cubit.dart';
import 'package:etudiant/features/justificatifs/cubit/justificatifs_state.dart';
import 'package:etudiant/features/justificatifs/models/justification.dart';
import 'package:etudiant/features/justificatifs/widgets/aucune_justification.dart';
import 'package:etudiant/features/justificatifs/widgets/justification_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:shimmer_effect/shimmer_effect.dart';

class Justificatifs extends StatefulWidget {
  const Justificatifs({super.key});

  @override
  State<Justificatifs> createState() => _JustificatifsState();
}

class _JustificatifsState extends State<Justificatifs> {
  @override
  void initState() {
    super.initState();
    context.read<JustificatifsCubit>().fetchjustificatifs();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Suivi des justificatifs", style: AppStyles.blueA20w700),
        centerTitle: true,
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
        automaticallyImplyLeading: false,
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 14.w),
          child: Column(
            children: [
              HeightSpace(16),
              Expanded(
                child: BlocBuilder<JustificatifsCubit, JustificationState>(
                  builder: (context, state) {
                    if (state is LoadingState) {
                      return ListView.builder(
                        itemCount: 6,
                        physics: const BouncingScrollPhysics(),
                        itemBuilder: (context, index) {
                          return Padding(
                            padding: EdgeInsets.only(bottom: 16.h),
                            child: ShimmerEffect(
                              baseColor: AppColors.greyColor,
                              highlightColor: AppColors.lightGreyColor,
                              child: Container(
                                padding: EdgeInsets.all(20.sp),
                                decoration: BoxDecoration(
                                  color: Colors.grey[200],
                                  borderRadius: BorderRadius.circular(24),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.spaceBetween,
                                      children: [
                                        Container(
                                          width: 130.w,
                                          height: 18.h,
                                          decoration: BoxDecoration(
                                            color: Colors.white,
                                            borderRadius: BorderRadius.circular(
                                              6,
                                            ),
                                          ),
                                        ),
                                        Container(
                                          width: 70.w,
                                          height: 28.h,
                                          decoration: BoxDecoration(
                                            color: Colors.white,
                                            borderRadius: BorderRadius.circular(
                                              10,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                    HeightSpace(10),
                                    Container(
                                      width: 100.w,
                                      height: 14.h,
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                    HeightSpace(8),
                                    Container(
                                      width: 120.w,
                                      height: 14.h,
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                    HeightSpace(6),
                                    Container(
                                      width: 160.w,
                                      height: 14.h,
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                    HeightSpace(14),
                                    Container(
                                      width: 180.w,
                                      height: 14.h,
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                    HeightSpace(6),
                                    Container(
                                      width: 140.w,
                                      height: 13.h,
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                    HeightSpace(21),
                                    Container(
                                      width: 120.w,
                                      height: 15.h,
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          );
                        },
                      );
                    }
                    if (state is ErrorState) {
                      return AucuneJustificationWidget(
                        Title1: "Une erreur est survenue",
                        Title2:
                            "Veuillez vérifier votre connexion et réessayer",
                      );
                    }
                    if (state is LoadedState) {
                      final List<Justification> justificatifsData =
                          state.products;

                      if (justificatifsData.isEmpty) {
                        return AucuneJustificationWidget(
                          Title1: "Aucune Justificatif pour le moment",
                          Title2:
                              "Vous serez informé dès qu'un changement survient.",
                        );
                      }
                      return RefreshIndicator(
                        backgroundColor: AppColors.whiteColor,
                        color: AppColors.blueColorE,
                        onRefresh: () async => context
                            .read<JustificatifsCubit>()
                            .fetchjustificatifs(),
                        child: ListView.builder(
                          physics: const BouncingScrollPhysics(
                            parent: ClampingScrollPhysics(),
                          ),
                          itemCount: justificatifsData.length + 1,

                          itemBuilder: (context, index) {
                            if (index == justificatifsData.length) {
                              return Padding(
                                padding: EdgeInsets.symmetric(
                                  vertical: 20.h,
                                  horizontal: 26.w,
                                ),
                                child: Bottons(
                                  textstyle: AppStyles.white15w700.copyWith(
                                    fontSize: 15.sp,
                                  ),
                                  title: "Nouveau justificatif",
                                  onPress: () {
                                    context.pushNamed(
                                      AppRoutes.soumettrejustificatif,
                                    );
                                  },
                                ),
                              );
                            }
                            final item = justificatifsData[index];
                            return Padding(
                              padding: EdgeInsets.only(bottom: 16.h),
                              child: JustificationCard(
                                title: item.matiere,
                                date:
                                    "${item.dateAbsence.day.toString().padLeft(2, '0')}/${item.dateAbsence.month.toString().padLeft(2, '0')}/${item.dateAbsence.year}",
                                type: item.typeJustification,
                                status: item.status,
                                submissionDate:
                                    "${item.createdAt.day.toString().padLeft(2, '0')}/${item.createdAt.month.toString().padLeft(2, '0')}/${item.createdAt.year}",
                                onPressmodifier: () {},
                                onPresssupprimer: () {},
                              ),
                            );
                          },
                        ),
                      );
                    }

                    return const SizedBox();
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
