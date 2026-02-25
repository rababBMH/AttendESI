import 'package:admin/core/styling/app_colors.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:google_fonts/google_fonts.dart';

class AppStyles {
  static TextStyle white20w700 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 20.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w700,
    ),
  );
  static TextStyle gridtext = GoogleFonts.inter(
    fontSize: 30.sp,
    fontWeight: FontWeight.w700,
    foreground: Paint()
      ..shader = LinearGradient(
        colors: [AppColors.blueColorE, Color(0xFF03B1EE)],
      ).createShader(Rect.fromLTWH(0.0, 0.0, 200.0, 70.0)),
  );

  static TextStyle black18w500 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 18.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w500,
    ),
  );
  static TextStyle white24w700 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 15.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w700,
    ),
  );
  static TextStyle black25w500 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 18.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w500,
    ),
  );
  static TextStyle grey20w500 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 20.sp,
      color: Color(0xFF828282),
      fontWeight: FontWeight.w500,
    ),
  );
}
