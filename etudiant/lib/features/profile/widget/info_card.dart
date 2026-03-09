import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';

class InfoCard extends StatelessWidget {
  final String title;
  final String? subtitle;
  final String? footer;
  final IconData? subtitleIcon;

  const InfoCard({
    super.key,
    required this.title,
    this.subtitle,
    this.footer,
    this.subtitleIcon,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      color: AppColors.lightGreyColor,
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: ListTile(
        title: Text(title, style: AppStyles.blue14w700),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (subtitle != null)
              Row(
                children: [
                  if (subtitleIcon != null) ...[
                    Icon(subtitleIcon, size: 16, color: Color(0xFF1F3352)),
                    WidthSpace(8),
                  ],
                  Text(subtitle!, style: AppStyles.grey14w700),
                ],
              ),
            if (footer != null)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Center(
                  child: Text(footer!, style: AppStyles.blue14w700),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
