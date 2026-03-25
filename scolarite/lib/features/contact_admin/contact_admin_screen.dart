import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/contact_admin/widgets/custom_button.dart';
import 'package:scolarite/features/contact_admin/widgets/custom_text_field.dart';
import 'package:scolarite/features/contact_admin/widgets/attachment_section.dart';
import 'package:file_picker/file_picker.dart';

class ContactAdminScreen extends StatefulWidget {
  const ContactAdminScreen({super.key});

  @override
  State<ContactAdminScreen> createState() => _ContactAdminScreenState();
}

class _ContactAdminScreenState extends State<ContactAdminScreen> {
  final _formKey = GlobalKey<FormState>();
  final objetController = TextEditingController();
  final messageController = TextEditingController();
  List<PlatformFile> files = [];

  /// ================= PICK FILE (WEB READY) =================
  Future<void> pickFile() async {
  //  print('🔥 pickFile() called'); // Debug
    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(
        allowMultiple: true,
        withData: true, // 🔥 obligatoire pour Flutter Web
        type: FileType.custom,
        allowedExtensions: ['pdf', 'jpg', 'png'],
      );
    //  print('✅ FilePicker result: $result');

      if (result != null) {
        setState(() {
          files.addAll(result.files);
        });
      //  print('📁 Added ${result.files.length} files');
      } else {
       // print('❌ No files selected');
      }
    } catch (e) {
    //  print('💥 FilePicker ERROR: $e');
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('Erreur sélection fichier: $e')));
      }
    }
  }

  /// ================= REMOVE FILE =================
  void removeFile(int index) {
    setState(() {
      files.removeAt(index);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                
                Text("Contacter Admin", style: AppStyles.blueBBw800),
                HeightSpace(100),

                
                Expanded(
                  child: Center(
                    child: Container(
                      width: 550.w,
                      decoration: BoxDecoration(
                        color: Color(0xffE6F2FF),
                        border: Border.all(color: const Color(0xff1351FE)),
                        borderRadius: BorderRadius.circular(26.r),
                      ),
                      child: Padding(
                        padding: EdgeInsets.all(20.sp),
                        child: SingleChildScrollView(
                          child: Form(
                            key: _formKey,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  "Envoyer un message",
                                  style: AppStyles.black3ASemiBold.copyWith(
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),

                                HeightSpace(10),

                                CustomTextField(
                                  label: "Objet",
                                  hint: "Ex: Impossible de ......",
                                  controller: objetController,
                                  validator: (value) {
                                    if (value == null || value.isEmpty) {
                                      return "L'objet est obligatoire";
                                    }
                                    if (value.length < 5) {
                                      return "Objet trop court";
                                    }
                                    return null;
                                  },
                                ),

                                HeightSpace(10),

                                CustomTextField(
                                  label: "Message",
                                  hint: "Décrivez votre problème ici...",
                                  controller: messageController,
                                  maxLines: 5,
                                  validator: (value) {
                                    if (value == null || value.isEmpty) {
                                      return "Le message est obligatoire";
                                    }
                                    if (value.length < 10) {
                                      return "Message trop court";
                                    }
                                    return null;
                                  },
                                ),

                                HeightSpace(10),

                                Padding(
                                  padding: EdgeInsets.only(left: 20.w),
                                  child: Text(
                                    'Importer pièces jointes (optionnelle)',
                                    style: AppStyles.black3ASemiBold,
                                  ),
                                ),

                                HeightSpace(10),

                                AttachmentSection(
                                  ///  on envoie seulement les noms à l’UI
                                  files: files.map((e) => e.name).toList(),

                                  onPickFile: pickFile,

                                  onDeleteFile: removeFile,
                                ),

                                HeightSpace(30),

                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceEvenly,
                                  children: [
                                    CustomButton(
                                      text: "Annuler",
                                      onPressed: () {
                                        objetController.clear();
                                        messageController.clear();
                                        setState(() => files.clear());
                                      },
                                      backgroundColor: Color(0xFFFAFCFE),
                                      textColor: Color(0xFF1E3A8A),
                                    ),
                                    CustomButton(
                                      text: "Envoyer",
                                      onPressed: () {
                                        if (_formKey.currentState!.validate()) {
                                        }
                                      },
                                      backgroundColor: Color(0xFF1E3A8A),
                                      textColor: Colors.white,
                                      icon: Icons.check,
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
