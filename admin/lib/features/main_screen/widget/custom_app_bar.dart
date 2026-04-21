import 'package:admin/core/assets/images.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:admin/core/styling/app_colors.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/widgets/spacing.dart';

class CustomAppBar extends StatelessWidget implements PreferredSizeWidget {
  final String title;
  final String? userName;
  final String? avatarUrl;
  final VoidCallback? onProfileTap;

  const CustomAppBar({
    super.key,
    required this.title,
    this.userName,
    this.avatarUrl,
    this.onProfileTap,
  });

  @override
  Widget build(BuildContext context) {
    return AppBar(
      toolbarHeight: 126.h,
      backgroundColor: AppColors.whiteColor,
      elevation: 0,
      scrolledUnderElevation: 0,
      surfaceTintColor: Colors.transparent,

      shape: const Border(
        bottom: BorderSide(color: Color(0xFFEEEEEE), width: 1),
      ),

      title: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: AppStyles.blueBB30w800),
          HeightSpace(20),
          Text(_getFormattedDate(), style: AppStyles.grey15w700),
        ],
      ),

      actions: [
        if (userName != null)
          Padding(
            padding: EdgeInsets.only(right: 20.w),
            child: InkWell(
              hoverColor: Colors.transparent,
              splashColor: Colors.transparent,
              highlightColor: Colors.transparent,
              onTap: onProfileTap,
              borderRadius: BorderRadius.circular(16.r),
              child: Row(
                children: [
                  Text(userName!, style: AppStyles.blueDBw800),
                  SizedBox(width: 10.w),
                  CircleAvatar(
                    radius: 35.r,
                    backgroundColor: const Color(0xFFDDE6F5),
                    child: ClipOval(
                      child: Image.asset(Images.profile, fit: BoxFit.cover),
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }

  @override
  Size get preferredSize => Size.fromHeight(126.h);
}

String _getFormattedDate() {
  final now = DateTime.now();
  return DateFormat("EEEE d MMMM yyyy", "fr_FR").format(now);
}
