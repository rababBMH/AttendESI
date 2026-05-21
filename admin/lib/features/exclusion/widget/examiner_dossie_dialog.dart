import 'package:admin/features/exclusion/widget/exclusion_table.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class ExaminerDossierDialog extends StatelessWidget {
  final ExclusionEntry entry;

  const ExaminerDossierDialog({super.key, required this.entry});

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: Colors.transparent,
      insetPadding: EdgeInsets.symmetric(horizontal: 80.w, vertical: 60.h),
      child: Container(
        width: 700.w,
        height: 800.h,
        padding: EdgeInsets.symmetric(horizontal: 40.w, vertical: 32.h),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(25.r),
          border: Border.all(color: Colors.black, width: 1.2),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.12),
              blurRadius: 30,
              offset: const Offset(0, 10),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ── Header ──────────────────────────────────────────────────
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Dossier-${entry.nom} ${entry.prenom}',
                  style: TextStyle(
                    fontSize: 22.sp,
                    fontWeight: FontWeight.w700,
                    color: Colors.grey[800],
                  ),
                ),
                GestureDetector(
                  onTap: () => Navigator.of(context).pop(),
                  child: Icon(Icons.close, size: 22.sp, color: Colors.black87),
                ),
              ],
            ),

            SizedBox(height: 70.h),

            // ── Labels row ──────────────────────────────────────────────
            Row(
              children: [
                SizedBox(
                  width: 220.w,
                  child: Text(
                    'Module',
                    style: TextStyle(
                      fontSize: 14.sp,
                      fontWeight: FontWeight.w600,
                      color: Colors.black,
                    ),
                  ),
                ),
                SizedBox(width: 16.w),
                SizedBox(
                  width: 180.w,
                  child: Text(
                    'Les absences justifiées',
                    style: TextStyle(
                      fontSize: 14.sp,
                      fontWeight: FontWeight.w600,
                      color: Colors.black,
                    ),
                  ),
                ),
                SizedBox(width: 16.w),
                SizedBox(
                  width: 180.w,
                  child: Text(
                    'Les absences non justifiées',
                    style: TextStyle(
                      fontSize: 14.sp,
                      fontWeight: FontWeight.w600,
                      color: Colors.black,
                    ),
                  ),
                ),
              ],
            ),

            SizedBox(height: 20.h),

            // ── Data row ────────────────────────────────────────────────
            Row(
              children: [
                _DataBox(text: entry.module, width: 220.w, isBold: true),
                SizedBox(width: 16.w),
                _DataBox(text: '${entry.nombreAbsences}', width: 180.w),
                SizedBox(width: 16.w),
                _DataBox(text: '${entry.nombreAbsences}', width: 180.w),
              ],
            ),

            SizedBox(height: 50.h),

            // ── Historique des absences ──────────────────────────────────
            Text(
              'Historique des absences',
              style: TextStyle(
                fontSize: 15.sp,
                fontWeight: FontWeight.w600,
                color: Colors.black87,
              ),
            ),

            SizedBox(height: 20.h),

            Container(
              width: 500.w,
              height: 180.h,
              decoration: BoxDecoration(
                color: Colors.white,
                border: Border.all(color: const Color(0xFFD0D5DD), width: 1.2),
                borderRadius: BorderRadius.circular(12.r),
              ),
              child: const SizedBox.shrink(),
            ),
              ////////////ici on dit ♥ Pas de maladie chronique enregistrée pour cet étudiant ou il ya 
            SizedBox(height: 80.h),

            // ── Action buttons ───────────────────────────────────────────
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _ActionButton(
                  label: "Prononcer l'exclusion",
                  backgroundColor: const Color(0xFFE53935),
                  onTap: () {
                    Navigator.of(context).pop();
                  },
                ),
                SizedBox(width: 24.w),
                _ActionButton(
                  label: 'Accorder une derogation',
                  backgroundColor: const Color(0xFF1E88E5),
                  onTap: () {
                    Navigator.of(context).pop();
                  },
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

// ── Data display box ───────────────────────────────────────────────────────────

class _DataBox extends StatelessWidget {
  final String text;
  final double width;
  final bool isBold;

  const _DataBox({
    required this.text,
    required this.width,
    this.isBold = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: 56.h,
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border.all(color: const Color(0xFFD0D5DD), width: 1.2),
        borderRadius: BorderRadius.circular(12.r),
      ),
      alignment: Alignment.center,
      child: Text(
        text,
        style: TextStyle(
          fontSize: 15.sp,
          fontWeight: isBold ? FontWeight.w700 : FontWeight.w500,
          color: Colors.black,
        ),
      ),
    );
  }
}

// ── Rounded action button ──────────────────────────────────────────────────────

class _ActionButton extends StatelessWidget {
  final String label;
  final Color backgroundColor;
  final VoidCallback onTap;

  const _ActionButton({
    required this.label,
    required this.backgroundColor,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: EdgeInsets.symmetric(horizontal: 28.w, vertical: 16.h),
        decoration: BoxDecoration(
          color: backgroundColor,
          borderRadius: BorderRadius.circular(50.r),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 15.sp,
            fontWeight: FontWeight.w700,
            color: Colors.white,
          ),
        ),
      ),
    );
  }
}
