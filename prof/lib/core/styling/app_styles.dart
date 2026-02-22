import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:prof/core/styling/app_colors.dart';

class AppStyles {
    static TextStyle white24w600 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 24.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w600,
    ),
  );
      static TextStyle white24w700 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 15.sp,
      color: AppColors.whiteColor,
      fontWeight: FontWeight.w700,
    ),

  );
   static TextStyle black15w600 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 15.sp,
      color: AppColors.blackColor,
      fontWeight: FontWeight.w600,
    ),
  );
   static TextStyle grey20w500 = GoogleFonts.inter(
    textStyle: TextStyle(
      fontSize: 200.sp,
      color:Color(0xFF828282) ,
      fontWeight: FontWeight.w500,
    ),
  );
}