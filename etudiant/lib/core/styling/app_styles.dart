import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:etudiant/core/styling/app_colors.dart';

class AppStyles {
  static TextStyle white24w600 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 24.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w600,
    ),
  );
  static TextStyle gridtext = GoogleFonts.poppins(
    fontSize: 25.sp,
    fontWeight: FontWeight.w700,
    foreground: Paint()
      ..shader = LinearGradient(
        colors: [AppColors.blueColorE, Color(0xFF03B1EE)],
      ).createShader(Rect.fromLTWH(0.0, 0.0, 200.0, 70.0)),
  );

  static TextStyle black13w500 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 13.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w500,
    ),
  );
  static TextStyle white24w700 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 15.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w700,
    ),
  );
  static TextStyle black15w600 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 15.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w600,
    ),
  );
  static TextStyle grey20w500 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 20.sp,
      color: Color(0xFF828282),
      fontWeight: FontWeight.w500,
    ),
  );
   static TextStyle blueA15w500 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 15.sp,
      color: Color(0xFF123A7A),
      fontWeight: FontWeight.w500,
    ),
  );
}
