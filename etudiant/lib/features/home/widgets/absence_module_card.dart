import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';


class AbsenceGrid extends StatelessWidget {
  final List<Map<String, dynamic>> modules;

  const AbsenceGrid({super.key, required this.modules});

  @override
  Widget build(BuildContext context) {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      mainAxisSpacing: 40.h,
      crossAxisSpacing: 12.w,
      childAspectRatio: 1.7.r,

      children: modules
          .map(
            (module) => AbsenceModuleCard(
              module: module['module'] as String,
              justified: module['justified'] as double,
              unjustified: module['unjustified'] as double,
            ),
          )
          .toList(),
    );
  }
}

class AbsenceModuleCard extends StatelessWidget {
  final String module;
  final double justified;
  final double unjustified;
  const AbsenceModuleCard({
    super.key,
    required this.module,
    required this.justified,
    required this.unjustified,
  });

  @override
  Widget build(BuildContext context) {
    final double totalAbsence = justified + unjustified;
    final bool isAtRisk = totalAbsence >= 60 || justified >= 60;
    return Container(
      height: 40.h,
      width: 190.w,
      padding: EdgeInsets.all(12.r),
      decoration: BoxDecoration(
        color: isAtRisk ? Colors.red.shade50 : AppColors.greyColor,
        borderRadius: BorderRadius.circular(16.r),
        border: Border.all(
          width: 0.5.w,
          color: isAtRisk ? AppColors.redColor : AppColors.bleuColorF,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.2),
            blurRadius: 4,
            offset: const Offset(0, 4),
          ),
        ],
      ),

      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            module,
            style: TextStyle(
              fontWeight: FontWeight.w700,
              fontSize: 14.sp,
              color: AppColors.blackColor,
            ),
          ),

          HeightSpace(10),

          /// Total Absences (justified + unjustified)
          LinearProgressIndicator(
            borderRadius: BorderRadius.circular(13.r),
            value: totalAbsence / 100,
            color: totalAbsence >= 60
                ? AppColors.redColor
                : AppColors.bleuColorF,
            backgroundColor: AppColors.whiteGreyColor,
          ),

          HeightSpace(6),
          Text(
            "$totalAbsence %",
            style: totalAbsence >= 60
                ? AppStyles.red13w900
                : AppStyles.blueF13w900,
          ),

          HeightSpace(8),

          /// Justified Absences
          LinearProgressIndicator(
            borderRadius: BorderRadius.circular(13.r),
            value: justified / 100,
            color: justified >= 60 ? AppColors.redColor : AppColors.bleuColor2,
            backgroundColor: AppColors.whiteGreyColor,
          ),
          HeightSpace(6),

          Text(
            "$justified %",
            style: justified >= 60 ? AppStyles.red13w900 : AppStyles.blue13w900,
          ),
        ],
      ),
    );
  }
}
