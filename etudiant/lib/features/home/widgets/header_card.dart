import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/features/profile/widget/profile.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:material_design_icons_flutter/material_design_icons_flutter.dart';

class HeaderCard extends StatefulWidget {
  final String userName;
  final String userPrenom;
  final String userGroup;

  const HeaderCard({
    super.key,
    required this.userName,
    required this.userPrenom,
    required this.userGroup,
  });

  @override
  State<HeaderCard> createState() => _HeaderCardState();
}

class _HeaderCardState extends State<HeaderCard> {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            /// Avatar
            GestureDetector(
              onTap: () {
                context.pushNamed(AppRoutes.profileScreen);
              },
              child: ProfileAvatar(width: 70.sp, height: 70.sp),
            ),
            WidthSpace(10),

            /// Name + Group
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    "${widget.userName} ${widget.userPrenom}",
                    style: AppStyles.blueA20w700.copyWith(fontSize: 16.sp),
                  ),
                  Text(
                    "Groupe: ${widget.userGroup}",
                    style: AppStyles.grey14w600,
                  ),
                ],
              ),
            ),

            /// Notification
            IconButton(
              icon: Icon(
                MdiIcons.bellBadgeOutline,
                size: 30.sp,
                color: const Color(0xff213656),
              ),
              onPressed: () {
                context.pushNamed(AppRoutes.notification);
              },
              color: AppColors.blueColorA,
            ),
          ],
        ),
      ],
    );
  }
}
