import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/justificatifs/justificatif_detail.dart';

class Justificatif {
  final String nom;
  final String niveau;
  final String module;
  final String dateAbs;
  final String dateSub;
  final String type;
  final String email;
  final String description;
  final bool malade;
  final String fileUrl;  
  final String fileName;

  Justificatif({
    required this.nom,
    required this.niveau,
    required this.module,
    required this.dateAbs,
    required this.dateSub,
    required this.type,
    required this.description,
    required this.email, 
    required this.malade, 
    required this.fileUrl, 
    required this.fileName,
  });
}

class JusticatifsScreen extends StatefulWidget {
  const JusticatifsScreen({super.key});

  @override
  State<JusticatifsScreen> createState() => _JusticatifsScreenState();
}

class _JusticatifsScreenState extends State<JusticatifsScreen> {
  final TextEditingController _searchController = TextEditingController();

  void _showJustificatifDetails(
    BuildContext context,
    Justificatif justificatif,
  ) {
    showGeneralDialog(
      context: context,
      barrierDismissible: true,
      barrierLabel: "Details",
      barrierColor: Colors.black.withOpacity(0.3),
      transitionDuration: const Duration(milliseconds: 300),
      pageBuilder: (context, animation, secondaryAnimation) {
        return BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 6, sigmaY: 6),
          child: Center(child: JustificatifDetail(justificatif: justificatif)),
        );
      },
      transitionBuilder: (context, animation, secondaryAnimation, child) {
        return FadeTransition(
          opacity: animation,
          child: ScaleTransition(
            scale: Tween<double>(begin: 0.9, end: 1).animate(animation),
            child: child,
          ),
        );
      },
    );
  }

  /// DATA (test)
  List<Justificatif> data = [
    Justificatif(
      nom: "Amina El Mansouri",
      niveau: "1CS",
      module: "Bases de données",
      dateAbs: "10/03/2026",
      dateSub: "11/03/2026",
      type: "Séance Normale",
      email: "s.limam@esi-sba.dz",
      description: " Certificat médical joint suite à une grippe sévère ",
      malade: true,
       fileUrl: "https://example.com/files/justificatif.pdf",
  fileName: "justificatif.pdf",
    ),
    Justificatif(
      nom: "Youssef Benali",
      niveau: "2CS",
      module: "Machine Learning",
      dateAbs: "10/03/2026",
      dateSub: "12/03/2026",
      type: "Test",
      email: "s.limam@es-sba.dz",
      description: "",
       malade: true,
        fileUrl: "https://example.com/files/justificatif.pdf",
  fileName: "justificatif.pdf",
    ),
    Justificatif(
      nom: "Youssef Benali",
      niveau: "2CS",
      module: "Machine Learning",
      dateAbs: "10/03/2026",
      dateSub: "12/03/2026",
      type: "Test",
      email: "s.limam@es-sba.dz",
      description: "",
       malade: false,
        fileUrl: "https://example.com/files/justificatif.pdf",
  fileName: "justificatif.pdf",
    ),
  ];

  List<Justificatif> filteredData = [];

  @override
  void initState() {
    super.initState();
    filteredData = data;
  }

  /// SEARCH
  void _onSearch(String value) {
    setState(() {
      filteredData = data.where((e) {
        return e.nom.toLowerCase().contains(value.toLowerCase());
      }).toList();
    });
  }

  /// TYPE COLOR
  Color getTypeColor(String type) {
    switch (type) {
      case "Séance Normale":
        return const Color(0xff28B58D);
      case "Test":
        return const Color(0xff5883C9);
      case "Examen":
        return const Color(0xffCD7B7B);
      default:
        return Colors.black;
    }
  }

  Widget buildHeaderCell(String text) {
    return Expanded(
      child: Text(text, style: AppStyles.black45Bold.copyWith(fontSize: 14.sp)),
    );
  }

  /// ROW
  Widget buildRow(Justificatif e) {
    return Container(
      padding: EdgeInsets.symmetric(vertical: 12.h),
      decoration: BoxDecoration(
        border: Border(bottom: BorderSide(color: Color(0xff828282))),
      ),
      child: Row(
        children: [
          Expanded(child: Text(e.nom, style: AppStyles.black45Bold12)),
          Expanded(child: Text(e.niveau, style: AppStyles.black45Bold12)),
          Expanded(child: Text(e.module, style: AppStyles.black45Bold12)),
          Expanded(child: Text(e.dateAbs, style: AppStyles.black45Bold12)),
          Expanded(child: Text(e.dateSub, style: AppStyles.black45Bold12)),
          Expanded(
            child: Text(
              e.type,
              style: AppStyles.black45Bold12.copyWith(
                color: getTypeColor(e.type),
              ),
            ),
          ),
          IconButton(
            onPressed: () {
              _showJustificatifDetails(context, e);
            },
            icon: const Icon(Icons.arrow_forward, color: Color(0xff0B68FC)),
          ),
        ],
      ),
    );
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
                Text("Planning", style: AppStyles.blueBBw800),
                HeightSpace(25),

                /// SEARCH BAR
                Container(
                  height: 50.h,
                  width: 300.w,
                  padding: EdgeInsets.symmetric(horizontal: 10.w),
                  decoration: BoxDecoration(
                    boxShadow: const [
                      BoxShadow(
                        color: Colors.black12,
                        blurRadius: 2,
                        offset: Offset(0, 4),
                      ),
                    ],
                    color: const Color(0xffF0F6FC),
                    borderRadius: BorderRadius.circular(54.r),
                  ),
                  child: TextField(
                    controller: _searchController,
                    textInputAction: TextInputAction.search,
                    onSubmitted: _onSearch,
                    style: AppStyles.grey13Bold.copyWith(
                      fontSize: 12.sp,
                      color: const Color(0xff454545),
                    ),
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.search_sharp),
                      hintText: "Rechercher par étudiant",
                      border: InputBorder.none,
                    ),
                  ),
                ),

                HeightSpace(45),

                /// TABLE
                Expanded(
                  child: Container(
                    padding: EdgeInsets.only(
                      top: 20.w,
                      left: 16.w,
                      right: 20.w,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xffE3EDF8),
                      border: Border.all(color: Color(0xff828282)),
                      borderRadius: BorderRadius.only(
                        topLeft: Radius.circular(26.r),
                        topRight: Radius.circular(26.r),
                      ),
                    ),
                    child: Column(
                      children: [
                        /// HEADER
                        Row(
                          children: [
                            buildHeaderCell("Nom Etudiant"),
                            buildHeaderCell("Niveau"),
                            buildHeaderCell("Module"),
                            buildHeaderCell("Date d'absence"),
                            buildHeaderCell("Date de soumission"),
                            buildHeaderCell("Type"),
                            WidthSpace(40),
                          ],
                        ),
                        const Divider(color: Color(0xff828282)),

                        /// BODY (scroll)
                        Expanded(
                          child: ListView.builder(
                            itemCount: filteredData.length,
                            itemBuilder: (context, index) {
                              return buildRow(filteredData[index]);
                            },
                          ),
                        ),
                      ],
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
