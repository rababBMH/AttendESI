import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/planning/models/planning_model.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class DayScheduleCard extends StatelessWidget {
  final String jour;
  final List<PlanningModel> matieres;

  const DayScheduleCard({
    super.key,
    required this.jour,
    required this.matieres,
  });

  @override
  Widget build(BuildContext context) {
    if (matieres.isEmpty) return SizedBox.shrink();
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.greyColor,
        borderRadius: BorderRadius.circular(12.r),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          /// HEADER JOUR
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF1351FE), Color(0xFF04AAEF)],
              ),
              borderRadius: BorderRadius.vertical(top: Radius.circular(12)),
            ),
            child: Text(
              jour,
              style: AppStyles.white15w700.copyWith(fontSize: 18.sp),
            ),
          ),

          /// LISTE DES COURS
          Padding(
            padding: const EdgeInsets.all(10),
            child: Column(
              children: List.generate(
                matieres.length,
                (i) => Column(
                  children: [
                    MatiereItem(matiere: matieres[i]),
                    if (i < matieres.length - 1)
                      Divider(color: AppColors.whiteColor, height: 12.h),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class MatiereItem extends StatelessWidget {
  final PlanningModel matiere;

  const MatiereItem({super.key, required this.matiere});
  String formatTime(DateTime time) {
    return "${time.hour.toString().padLeft(2, '0')}:${time.minute.toString().padLeft(2, '0')}";
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          /// INFO COURS
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                /// NOM
                Text(
                  (matiere.typeSeance?.isNotEmpty == true)
                      ? '${matiere.typeSeance} ${matiere.nomMatiere ?? ''}'
                      : (matiere.nomMatiere ?? ''),
                  style: AppStyles.black15w700.copyWith(
                    fontWeight: FontWeight.w500,
                  ),
                ),
                HeightSpace(10),

                /// HEURE + SALLE
                Row(
                  children: [
                    Icon(
                      Icons.access_time,
                      size: 14.sp,
                      color: AppColors.blueColorA,
                    ),
                    WidthSpace(4),
                    Text(
                      "${formatTime(matiere.heureDebut!)} - ${formatTime(matiere.heureFin!)}",
                      style: AppStyles.black12w300,
                    ),
                    WidthSpace(14),
                    Icon(
                      Icons.location_on,
                      size: 14.sp,
                      color: AppColors.blueColorA,
                    ),
                    WidthSpace(4),
                    Text(matiere.salle!, style: AppStyles.black12w300),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
