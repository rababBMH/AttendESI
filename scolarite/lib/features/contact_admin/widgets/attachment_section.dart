import 'package:dotted_border/dotted_border.dart';
import 'package:flutter/material.dart';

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
            radius: const Radius.circular(16),
            dashPattern: const [6, 4],
            color: const Color(0xFFB8C2CC),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 28),
              decoration: BoxDecoration(
                color: const Color(0xFFEAF1FB),
                borderRadius: BorderRadius.circular(16),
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
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFD6E4F7),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(
                        Icons.file_upload_outlined,
                        color: Color(0xFF3A6EA5),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    "Cliquez ici pour importer un fichier",
                    style: TextStyle(fontSize: 13, color: Colors.black54),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    "PDF, JPG ou PNG",
                    style: TextStyle(fontSize: 11, color: Colors.black38),
                  ),
                ],
              ),
            ),
          ),
        ),

        const SizedBox(height: 10),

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
                    child: const Icon(
                      Icons.insert_drive_file_outlined,
                      size: 18,
                      color: Color(0xFF3A6EA5),
                    ),
                  ),
                  const SizedBox(width: 10),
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
                      child: const Icon(
                        Icons.close,
                        size: 16,
                        color: Colors.red,
                      ),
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
