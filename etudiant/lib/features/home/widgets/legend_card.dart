import 'package:etudiant/core/styling/app_colors.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class LegendCard extends StatelessWidget {
  const LegendCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 10.h),
      decoration: BoxDecoration(
        color: const Color(0xffF2F7FC),
        borderRadius: BorderRadius.circular(14.r),
        border: Border.all(color: const Color(0xFFC4D7EC)),
    
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: const [
          _LegendItem(color: Color(0xFF7EBDEB), label: 'Total Absences'),
          SizedBox(height: 6),
          _LegendItem(color: Color(0xFF2B90D7), label: 'Absences Justifiées'),
          SizedBox(height: 6),
          _LegendItem(color: Color(0xFFF06464), label: '3 absences ou plus'),
        ],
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
        Icon(Icons.circle, size: 10.r, color: color),
        SizedBox(width: 7.w),
        Text(
          label,
          style: TextStyle(
            fontSize: 12.sp,
            color: AppColors.blackColor,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    );
  }
}
