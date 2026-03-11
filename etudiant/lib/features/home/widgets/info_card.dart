import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class InfoCard extends StatelessWidget {
  final String title;
  final String? subtitle;
  final IconData? subtitleIcon;
  final TextAlign? textAlign;

  const InfoCard({
    super.key,
    required this.title,
    this.subtitle,
    this.subtitleIcon,
    this.textAlign,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      color: AppColors.lightGreyColor,
      margin: EdgeInsets.symmetric(horizontal: 16.w, vertical: 8.h),
      child: ListTile(
        title: Text(title, style: AppStyles.blue14w700, textAlign: textAlign),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (subtitle != null)
              Row(
                children: [
                  if (subtitleIcon != null) ...[
                    Icon(subtitleIcon, size: 18.sp, color: Color(0xFF1F3352)),
                    WidthSpace(8),
                  ],
                  Text(subtitle!, style: AppStyles.grey14w700),
                ],
              ),
          ],
        ),
      ),
    );
  }
}
