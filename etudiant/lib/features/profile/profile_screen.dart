import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/profile.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding( 
        padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
        child: Column(
          children: [
            /// Avatar
            ProfileAvatar(width: 100.sp, height: 100.sp),
            HeightSpace(20),

            /// Name
            Text(
              "Boumahdi Rabab",
              style: AppStyles.blueA15w500,
            ),
            HeightSpace(10),
            
           
          ],
        ),
      ),
      );
  }
}
