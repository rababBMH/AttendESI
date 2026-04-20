import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:admin/core/styling/app_colors.dart'; // Ensure this matches your path

class CustomSearchField extends StatelessWidget {
  final TextEditingController controller;
  final String hintText;
  final String? Function(String?)? validator;
  final void Function(String)? onChanged;
  final double? width;

  const CustomSearchField({
    super.key,
    required this.controller,
    this.hintText = 'Rechercher.....',
    this.validator,
    this.onChanged,
    this.width,
  });

  @override
  Widget build(BuildContext context) {
    return Theme(
      data: Theme.of(context).copyWith(
        textSelectionTheme: TextSelectionThemeData(
          cursorColor: AppColors.blueColorE,
          selectionHandleColor: AppColors.blueColorE,
          selectionColor: AppColors.blueColorE.withOpacity(0.2),
        ),
      ),
      child: SizedBox(
        width: width ?? 250.w,
        height: 59.h,

        child: TextFormField(
          controller: controller,
          validator: validator,
          onChanged: onChanged,
          decoration: InputDecoration(
            hintText: hintText,
            hintStyle: TextStyle(
              color: const Color(0xFF454545),
              fontSize: 18.sp,
            ),
            prefixIcon: Padding(
              padding: EdgeInsets.symmetric(horizontal: 12.w),
              child: Icon(Icons.search, size: 24.sp, color: Colors.grey),
            ),
            prefixIconConstraints: const BoxConstraints(
              minWidth: 0,
              minHeight: 0,
            ),
            filled: true,
            fillColor: const Color(0xFFE4EEFA),
            contentPadding: EdgeInsets.symmetric(vertical: 12.h),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(30.r),
              borderSide: BorderSide.none,
            ),

            errorStyle: const TextStyle(height: 0),
          ),
        ),
      ),
    );
  }
}
