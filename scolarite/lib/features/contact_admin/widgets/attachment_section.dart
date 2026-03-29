import 'package:dotted_border/dotted_border.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/widgets/spacing.dart';

class AttachmentSection extends StatelessWidget {
  final List<String> files;
  final VoidCallback onPickFile;
  final void Function(int index)? onDeleteFile;

  const AttachmentSection({
    super.key,
    required this.files,
    required this.onPickFile,
    this.onDeleteFile,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        /// -------- UPLOAD BOX ----------
        GestureDetector(
          onTap: onPickFile,
          child: DottedBorder(
            borderType: BorderType.RRect,
            radius: Radius.circular(16.r),
            dashPattern: const [6, 4],
            color: const Color(0xFFB8C2CC),
            child: Container(
              width: double.infinity,
              padding: EdgeInsets.symmetric(vertical: 20.h),
              decoration: BoxDecoration(
                color: const Color(0xFFF0F7FE),
                borderRadius: BorderRadius.circular(16.r),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                children: [
                  InkWell(
                    onTap: onPickFile,
                    child: Container(
                      padding: EdgeInsets.all(12.sp),
                      decoration: BoxDecoration(
                        color: const Color(0xFFD6E4F7),
                        borderRadius: BorderRadius.circular(12.r),
                      ),
                      child: const Icon(
                        Icons.file_upload_outlined,
                        color: Color(0xFF3A6EA5),
                      ),
                    ),
                  ),
                  HeightSpace(12),
                  Text(
                    "Cliquez ici pour importer un fichier",
                    style: TextStyle(fontSize: 13.sp, color: Colors.black54),
                  ),
                  HeightSpace(6),
                  Text(
                    "PDF, JPG ou PNG (max 5 Mo, max 5 fichiers)",
                    style: TextStyle(fontSize: 11.sp, color: Colors.black38),
                  ),
                ],
              ),
            ),
          ),
        ),

        HeightSpace(10),

        /// -------- FILE LIST ----------
        ...List.generate(files.length, (index) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: const Color(0xFFEAF1FB),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: const Color(0xFFD0D7E2)),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.06),
                    blurRadius: 8,
                    offset: const Offset(0, 3),
                  ),
                ],
              ),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: const Color(0xFFD6E4F7),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Icon(
                      Icons.insert_drive_file_outlined,
                      size: 18.sp,
                      color: Color(0xFF3A6EA5),
                    ),
                  ),
                  WidthSpace(10),
                  Expanded(
                    child: Text(files[index], overflow: TextOverflow.ellipsis),
                  ),
                  GestureDetector(
                    onTap: () => onDeleteFile?.call(index),
                    child: Container(
                      padding: const EdgeInsets.all(4),
                      decoration: BoxDecoration(
                        color: Colors.red.withOpacity(0.08),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(Icons.close, size: 16.sp, color: Colors.red),
                    ),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }
}
