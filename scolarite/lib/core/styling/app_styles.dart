
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:scolarite/core/styling/app_colors.dart';

class AppStyles {
  static TextStyle white20w700 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 20.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w700,
    ),
  );
  static TextStyle gridtext = GoogleFonts.poppins(
    fontSize: 30.sp,
    fontWeight: FontWeight.w700,
    foreground: Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFF135BFC), Color(0xFF1BB9EE)],
      ).createShader(const Rect.fromLTWH(0.0, 0.0, 500.0, 50.0)),
  );

  static TextStyle black18w500 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 18.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w500,
    ),
  );
  static TextStyle white24w700 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 24.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w700,
    ),
  );
  static TextStyle black25w500 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 18.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w500,
    ),
  );
  static TextStyle grey20w500 = GoogleFonts.poppins(
    textStyle: TextStyle(
      fontSize: 20.sp,
      color: Color(0xFF828282),
      fontWeight: FontWeight.w500,
    ),
  );
}
