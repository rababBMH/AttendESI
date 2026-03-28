import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/styling/app_colors.dart';
import 'package:prof/core/styling/app_styles.dart';
import 'package:prof/core/utils/snack_bar.dart';
import 'package:prof/core/widgets/Bottons.dart';
import 'package:prof/core/widgets/spacing.dart';
import 'package:prof/features/etudiant/marquer_absence/cubit/module_cubit.dart';
import 'package:prof/features/etudiant/marquer_absence/cubit/module_state.dart';
import 'package:prof/features/etudiant/marquer_absence/widgets/my_stepper.dart';
import 'package:shimmer_effect/shimmer_effect.dart';

class MarquerAbsence3 extends StatefulWidget {
  final String niveau;
  final String specialite;
  final String groupe;
  const MarquerAbsence3({
    super.key,
    required this.niveau,
    required this.specialite,
    required this.groupe,
  });

  @override
  State<MarquerAbsence3> createState() => _MarquerAbsence3State();
}

class _MarquerAbsence3State extends State<MarquerAbsence3> {
  String? selectedmodule;

  @override
  void initState() {
    super.initState();
    _fetch();
  }

  void _fetch() {
    context.read<ModuleCubit>().getmodule(
      niveau: widget.niveau,
      specialite: widget.specialite,
      groupe: widget.groupe,
    );
  }

  Widget _buildShimmerCheckboxList() {
    return Column(
      children: List.generate(5, (index) {
        return ShimmerEffect(
          baseColor: const Color(0xFFDDE8F5),
          highlightColor: Colors.white,
          child: Container(
            height: 56.h,
            padding: EdgeInsets.symmetric(horizontal: 16.w),
            margin: EdgeInsets.symmetric(vertical: 8.h),
            decoration: BoxDecoration(
              color: const Color(0xFFE4EEFA),
              borderRadius: BorderRadius.circular(20.r),
            ),
          ),
        );
      }),
    );
  }

  Widget _buildCheckboxList({
    required List<String> items,
    required String? selectedValue,
    required ValueChanged<String?> onChanged,
  }) {
    return Column(
      children: items.map((item) {
        return Container(
          padding: EdgeInsets.symmetric(horizontal: 16.w),
          margin: EdgeInsets.symmetric(vertical: 8.h),
          decoration: BoxDecoration(
            color: const Color(0xFFE4EEFA),
            borderRadius: BorderRadius.circular(20.r),
            boxShadow: [
              BoxShadow(
                color: Colors.grey.withOpacity(0.3),
                blurRadius: 4,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: CheckboxListTile(
            title: Text(item, style: AppStyles.black15w600),
            value: selectedValue == item,
            onChanged: (bool? value) {
              onChanged(value == true ? item : null);
            },
            activeColor: AppColors.blueColorA,
            checkColor: Colors.white,
            controlAffinity: ListTileControlAffinity.trailing,
            contentPadding: EdgeInsets.zero,
          ),
        );
      }).toList(),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        automaticallyImplyLeading: true,
        centerTitle: true,
        title: Text("Marquer les Absences", style: AppStyles.blueA20w700),
        toolbarHeight: 209.h,
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(0),
          child: Padding(
            padding: EdgeInsets.only(bottom: 16.h),
            child: const MyStepper(currentStep: 2),
          ),
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: RefreshIndicator(
                color: AppColors.blueColorA,
                onRefresh: () async => _fetch(),
                child: SingleChildScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: EdgeInsets.symmetric(horizontal: 25.w),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      HeightSpace(30),
                      Text(
                        "Module",
                        style: AppStyles.blueA15w500.copyWith(
                          fontSize: 18.sp,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      HeightSpace(10),
                      BlocConsumer<ModuleCubit, ModuleState>(
                        listener: (context, state) {
                          if (state is ModuleError) {
                            ShowSnackBar.showAnimatedSnackDialog(
                              context: context,
                              message: state.error,
                              type: AnimatedSnackBarType.error,
                            );
                          }
                        },
                        builder: (context, state) {
                          if (state is ModuleLoading) {
                            return _buildShimmerCheckboxList();
                          } else if (state is ModuleLoaded) {
                            if (state.modules.isEmpty) {
                              return SizedBox(
                                height: 500.h,
                                child: Center(
                                  child: Text(
                                    "Pas de modules pour vous\npour le moment.",
                                    style: AppStyles.black15w600,
                                    textAlign: TextAlign.center,
                                  ),
                                ),
                              );
                            }
                            return _buildCheckboxList(
                              items: state.modules,
                              selectedValue: selectedmodule,
                              onChanged: (val) =>
                                  setState(() => selectedmodule = val),
                            );
                          }
                          return _buildShimmerCheckboxList();
                        },
                      ),
                      HeightSpace(30),
                    ],
                  ),
                ),
              ),
            ),

            Padding(
              padding: EdgeInsets.symmetric(horizontal: 25.w, vertical: 16.h),
              child: Bottons(
                onPress: () {
                  if (selectedmodule == null) {
                    ShowSnackBar.showAnimatedSnackDialog(
                      context: context,
                      message:
                          "Veuillez sélectionner un élément dans la liste.",
                      type: AnimatedSnackBarType.error,
                    );
                    return;
                  }
                  context.pushNamed(AppRoutes.marquerabsence3);
                },
                title: "Suivant",
                textstyle: AppStyles.white15w700,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
