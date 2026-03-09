import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';

import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class JustificationCard extends StatelessWidget {
  final String title;
  final String date;
  final String type;
  final String reason;
  final String status;
  final void Function() onPressmodifier;
  final void Function() onPresssupprimer;

  final String? submissionDate;

  const JustificationCard({
    super.key,
    required this.title,
    required this.date,
    required this.type,
    required this.reason,
    required this.status,
    required this.onPressmodifier,
    required this.onPresssupprimer,
    this.submissionDate,
  });

  @override
  Widget build(BuildContext context) {
    Color statusBg;
    String adminComment;
    final List<Color> defaultGradient = [
      const Color(0xFF1351FE), // blueColorE
      const Color(0xFF04AAEF), // bleuColor1
    ];

    if (status == "Validé") {
      statusBg = const Color(0xFFB1DDC5);
      adminComment = "   Justificatif accepté";
    } else if (status == "Réfuser") {
      statusBg = const Color(0xFFF0B9B3);
      adminComment = "   Justificatif réfusé";
    } else {
      statusBg = const Color(0xFFF0E2B3);
      adminComment = "";
    }

    return Container(
      padding: EdgeInsets.all(20.sp),
      decoration: BoxDecoration(
        color: AppColors.greyColor,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 10.r,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                title,
                style: AppStyles.grey20w500.copyWith(color: Color(0xFF454545)),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: statusBg,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  status,
                  style: AppStyles.black15w600.copyWith(
                    color: Color(0xFF454545),
                  ),
                ),
              ),
            ],
          ),
          const HeightSpace(5),
          Text("Date: $date", style: TextStyle(fontSize: 14.sp)),
          HeightSpace(4),
          Text(
            type,
            style: AppStyles.black15w600.copyWith(
              fontWeight: FontWeight.w500,
              fontSize: 14.sp,
            ),
          ),
          Text(reason, style: TextStyle(fontSize: 14.sp)),
          HeightSpace(11),
          Text(
            "Commentaire Administrateur:",
            style: AppStyles.blueA15w500.copyWith(
              fontSize: 14.sp,
              color: Color(0xFF123A7A),
            ),
          ),
          HeightSpace(2),
          Text(
            adminComment,
            style: const TextStyle(
              color: Color(0xFF00A3FF),
              fontSize: 13,
              fontStyle: FontStyle.italic,
            ),
          ),
          status != "En attente" ? const HeightSpace(21) : HeightSpace(0),
          Text("Soumis le: $submissionDate", style: TextStyle(fontSize: 15.sp)),
          if (status == "En attente") ...[
            const HeightSpace(15),
            Row(
              mainAxisAlignment: MainAxisAlignment.end,
              children: [
                SizedBox(
                  width: 100.w,
                  height: 40.h,
                  child: Container(
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(10.r),
                      gradient: LinearGradient(colors: defaultGradient),
                    ),
                    child: ElevatedButton(
                      onPressed: onPressmodifier,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.transparent,
                        shadowColor: Colors.transparent,
                        padding: EdgeInsets.zero,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10.r),
                        ),
                      ),
                      child: Text(
                        "Modifier",
                        style: AppStyles.black15w600.copyWith(
                          color: Colors.white,
                          fontSize: 13.sp,
                        ),
                      ),
                    ),
                  ),
                ),

                const WidthSpace(10),

                SizedBox(
                  width: 100.w,
                  height: 40.h,
                  child: OutlinedButton(
                    onPressed: onPresssupprimer,
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(
                        color: Color(0xFF00A3FF),
                        width: 1.5,
                      ),
                      padding: EdgeInsets.zero,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10.r),
                      ),
                    ),
                    child: Text(
                      "Supprimer",
                      style: AppStyles.black15w600.copyWith(
                        color: const Color(0xFF00A3FF),
                        fontSize: 13.sp,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
