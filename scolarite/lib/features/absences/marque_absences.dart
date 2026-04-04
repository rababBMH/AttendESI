import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/absences/cubit/absences_cubit.dart';
import 'package:scolarite/features/absences/cubit/absences_state.dart';
import 'package:scolarite/features/absences/cubit/absences_validate_cubit.dart';
import 'package:scolarite/features/absences/cubit/absences_validate_state.dart';
import 'package:scolarite/features/absences/models/absence_models.dart';
import 'package:scolarite/features/absences/widgets/buttons.dart';

class MarquerAbsences extends StatefulWidget {
  final VoidCallback onCancel;
  final String situation;

  const MarquerAbsences({
    super.key,
    required this.onCancel,
    required this.situation,
  });

  @override
  State<MarquerAbsences> createState() => _MarquerAbsencesState();
}

class _MarquerAbsencesState extends State<MarquerAbsences> {
  List<Map<String, dynamic>> students = [];
  List<Map<String, dynamic>> filteredStudents = [];
  final TextEditingController _searchController = TextEditingController();

  bool _isInitialized = false;

  @override
  void initState() {
    super.initState();
    context.read<AbsencesValidateCubit>().validerAbsences;
  }

  void _filterStudents(String query) {
    setState(() {
      if (query.isEmpty) {
        filteredStudents = List.from(students);
      } else {
        filteredStudents = students.where((student) {
          final fullName = "${student["nom"]} ${student["prenom"]}"
              .toLowerCase();

          final nom = (student["nom"] ?? "").toLowerCase();
          final prenom = (student["prenom"] ?? "").toLowerCase();

          final q = query.toLowerCase();

          return nom.contains(q) || prenom.contains(q) || fullName.contains(q);
        }).toList();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return BlocConsumer<AbsencesValidateCubit, AbsencesValidateState>(
      listener: (context, validateState) {
        if (validateState is AbsencesValidateSuccess) {
          ShowSnackBar.showAnimatedSnackDialog(
            context: context,
            message: validateState.message,
            type: AnimatedSnackBarType.success,
          );
        }

        if (validateState is AbsencesValidateError) {
          ShowSnackBar.showAnimatedSnackDialog(
            context: context,
            message: validateState.error,
            type: AnimatedSnackBarType.error,
          );
        }
      },
      builder: (context, validateState) {
        return BlocBuilder<AbsenceCubit, AbsenceState>(
          builder: (context, state) {
            /// LOADING
            if (state is AbsenceLoading) {
              return const Center(
                child: CircularProgressIndicator(color: Color(0xff6095E8)),
              );
            }

            /// ERROR
            if (state is AbsenceError) {
              return Center(child: Text(state.error));
            }

            /// SUCCESS
            if (state is AbsenceSuccess) {
              final data = state.data;

              /// convertir API → UI
              students =
                  data.etudiants?.map((e) {
                    return {
                      "nom": e.nom ?? "",
                      "prenom": e.prenom ?? "",
                      "matricule": e.matricule ?? "",
                      "authId": e.authId,
                      "present": e.statut == "PRESENT",
                    };
                  }).toList() ??
                  [];

              /// init une seule fois
              if (!_isInitialized) {
                filteredStudents = List.from(students);
                _isInitialized = true;
              }

              return _buildContent(data, validateState);
            }

            return const SizedBox();
          },
        );
      },
    );
  }

  Widget _buildContent(
    AbsenceModels data,
    AbsencesValidateState validateState,
  ) {
    final isLoading = validateState is AbsencesValidateLoading;

    return Column(
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Absences", style: AppStyles.blueBBw800),
                HeightSpace(12),
                Text(
                  "   Liste des etudiants",
                  style: AppStyles.black18w500.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
                HeightSpace(12),
                Text("       ${data.entete}", style: AppStyles.black45Bold12),
              ],
            ),
            Text(
              DateFormat(
                "EEEE d MMMM yyyy",
                "fr_FR",
              ).format(data.examen?.date ?? DateTime.now()),
              style: AppStyles.grey13w700,
            ),
          ],
        ),
        HeightSpace(30),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: 50.w, vertical: 5.h),
          child: Container(
            height: 760.h,
            padding: EdgeInsets.all(30.h),
            decoration: BoxDecoration(
              color: Color(0xffDCECFF),
              borderRadius: BorderRadius.circular(20.r),
              border: Border.all(color: Color(0xff1351FE), width: 1.w),
            ),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    //search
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
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(54.r),
                      ),
                      child: TextField(
                        onChanged: _filterStudents,
                        controller: _searchController,
                        textInputAction: TextInputAction.search,
                        onSubmitted: (value) {},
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
                    //buttons
                    Row(
                      children: [
                        topButton(
                          title: "Tous Present",
                          icon: Icons.person_outline_outlined,
                          onPressed: () {
                            setState(() {
                              for (var s in students) {
                                s["present"] = true;
                              }

                              for (var s in filteredStudents) {
                                s["present"] = true;
                              }
                            });
                          },
                        ),
                        WidthSpace(20),
                        topButton(
                          title: "Tous Absent",
                          icon: Icons.person_off_outlined,
                          onPressed: () {
                            setState(() {
                              for (var s in students) {
                                s["present"] = false;
                              }

                              for (var s in filteredStudents) {
                                s["present"] = false;
                              }
                            });
                          },
                        ),
                      ],
                    ),
                  ],
                ),

                HeightSpace(50),

                /// HEADER
                Row(
                  children: [
                    _headerCell("#", 2),
                    _headerCell("Nom", 3),
                    _headerCell("Prénom", 3),
                    _headerCell("Matricule", 3),
                    _headerCell("Statut", 4),
                  ],
                ),

                HeightSpace(12),

                Divider(color: Color(0xff98BFE5), height: 2.w),

                /// LIST
                Expanded(
                  child: filteredStudents.isEmpty
                      ? const Center(
                          child: Padding(
                            padding: EdgeInsets.all(20),
                            child: Text(
                              "Aucun étudiant trouvé",
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: Colors.grey,
                              ),
                            ),
                          ),
                        )
                      : ListView.builder(
                          itemCount: filteredStudents.length,
                          itemBuilder: (context, index) {
                            var student = filteredStudents[index];
                            return Column(
                              children: [
                                Row(
                                  children: [
                                    _cell("${index + 1}", 2),
                                    _cell(student["nom"], 3),
                                    _cell(student["prenom"], 3),
                                    _cell(student["matricule"], 3),

                                    /// Toggle + status
                                    Expanded(
                                      flex: 4,
                                      child: Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.center,
                                        children: [
                                          Transform.scale(
                                            scale: 0.75,
                                            child: Switch(
                                              padding: EdgeInsets.all(6),
                                              value: student["present"],
                                              onChanged: (val) {
                                                setState(() {
                                                  final matricule =
                                                      student["matricule"];

                                                  final realIndex = students
                                                      .indexWhere(
                                                        (s) =>
                                                            s["matricule"] ==
                                                            matricule,
                                                      );

                                                  if (realIndex != -1) {
                                                    students[realIndex]["present"] =
                                                        val;
                                                  }

                                                  final filteredIndex =
                                                      filteredStudents
                                                          .indexWhere(
                                                            (s) =>
                                                                s["matricule"] ==
                                                                matricule,
                                                          );

                                                  if (filteredIndex != -1) {
                                                    filteredStudents[filteredIndex]["present"] =
                                                        val;
                                                  }
                                                });
                                              },
                                              activeColor: Colors.white,
                                              activeTrackColor: const Color(
                                                0xffA5D6A7,
                                              ),
                                              inactiveThumbColor: const Color(
                                                0xffEF9A9A,
                                              ),
                                              inactiveTrackColor: Colors.white,
                                            ),
                                          ),
                                          WidthSpace(40),
                                          Container(
                                            padding: EdgeInsets.symmetric(
                                              horizontal: 12,
                                              vertical: 6,
                                            ),
                                            decoration: BoxDecoration(
                                              color: student["present"]
                                                  ? Color(0xff90C28E)
                                                  : Color(0xffCF8686),
                                              borderRadius:
                                                  BorderRadius.circular(6.r),
                                            ),
                                            child: Text(
                                              student["present"]
                                                  ? "Present"
                                                  : "Absent",
                                              style: TextStyle(
                                                color: Colors.white,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                                Divider(color: Colors.blue.shade100),
                              ],
                            );
                          },
                        ),
                ),

                HeightSpace(20),

                /// BUTTONS BOTTOM
                Row(
                  mainAxisAlignment: MainAxisAlignment.start,
                  children: [
                    bottomButton(
                      title: "Annuler",
                      backgroundColor: Color(0xffFAFCFE),
                      textColor: Color(0xff123A7A),
                      onPressed: widget.onCancel,
                    ),
                    WidthSpace(20),

                    bottomButton(
                      title: isLoading ? "Validation..." : "Valider",
                      backgroundColor: Color(0xff1E3A8A),
                      textColor: Color(0xffFAFCFE),
                      onPressed: isLoading
                          ? () {} // ✅ fonction vide au lieu de null
                          : () {
                              final state =
                                  context.read<AbsenceCubit>().state
                                      as AbsenceSuccess;

                              final absents = students
                                  .where((s) => s["present"] == false)
                                  .map((s) => s["authId"])
                                  .toList();

                              final presents = students
                                  .where((s) => s["present"] == true)
                                  .map((s) => s["authId"])
                                  .toList();

                              context
                                  .read<AbsencesValidateCubit>()
                                  .validerAbsences(
                                    situation: widget.situation,
                                    examenId: state.data.examen?.id ?? 0,
                                    absences: List<String>.from(absents),
                                    presences: List<String>.from(presents),
                                  );
                            },
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

Widget _headerCell(String text, int flex) {
  return Expanded(
    flex: flex,
    child: Center(child: Text(text, style: AppStyles.black3ASemiBold)),
  );
}

Widget _cell(String text, int flex) {
  return Expanded(
    flex: flex,
    child: Center(
      child: Text(
        text,
        style: AppStyles.black16wBold.copyWith(fontSize: 14.sp),
      ),
    ),
  );
}
