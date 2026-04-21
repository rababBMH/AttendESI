import 'package:admin/core/styling/app_colors.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:admin/features/gestion_comptes/etudiant/cubit/liste_etudiant_cubit.dart';
import 'package:admin/features/gestion_comptes/etudiant/cubit/liste_etudiant_state.dart';
import 'package:admin/features/gestion_comptes/etudiant/models/etudiant_model.dart';
import 'package:admin/features/gestion_comptes/widget/boxes.dart';
import 'package:admin/features/gestion_comptes/widget/search.dart';
import 'package:admin/features/gestion_comptes/widget/student_table.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';

class Etudiant extends StatefulWidget {
  const Etudiant({super.key});
  @override
  State<Etudiant> createState() => _EtudiantState();
}

class _EtudiantState extends State<Etudiant> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _Controller = TextEditingController();

  @override
  void initState() {
    super.initState();
    context.read<EtudiantCubit>().loadEtudiants();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0F4FF),
      appBar: AppBar(
        backgroundColor: AppColors.whiteColor,
        toolbarHeight: 125.h,
        elevation: 0,
        centerTitle: false,
        titleSpacing: 20.w,
        title: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Column(
              mainAxisAlignment: MainAxisAlignment.start,
              children: [
                Text(
                  "Etudiant",
                  style: AppStyles.white24w700.copyWith(
                    color: const Color(0xFF0969BB),
                    fontSize: 23.sp,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                HeightSpace(8),
                Text(
                  DateFormat(
                    '    EEEE d MMMM yyyy',
                    'fr_FR',
                  ).format(DateTime.now()),
                  style: AppStyles.white20w700.copyWith(
                    color: Color(0xFF828282),
                    fontSize: 13.sp,
                  ),
                ),
              ],
            ),
            Spacer(),
            Form(
              key: _formKey,
              child: CustomSearchField(
                controller: _Controller,
                width: 250.w,
                onChanged: (value) {
                  //  context.read<EtudiantCubit>().search(value);
                },
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return "Le champ ne peut pas être vide";
                  }
                  return null;
                },
              ),
            ),
          ],
        ),
      ),
      body: SingleChildScrollView(
        child: Column(
          children: [
            HeightSpace(33),
            SizedBox(
              height: 70.h,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: [
                  WidthSpace(30),
                  CreateAccountButton(
                    onPressed: () {},
                    text: "Créer un compte",
                    icon: Icons.add,
                  ),
                  SizedBox(width: 10.w),
                  CreateAccountButton(
                    onPressed: () {},
                    text: "Importer fichier Excel",
                    icon: Icons.cloud_upload_outlined,
                  ),
                  SizedBox(width: 10.w),
                  CreateAccountButton(
                    onPressed: () {},
                    text: "Etudiant Archiver",
                    icon: Icons.person_outline,
                  ),
                ],
              ),
            ),
            HeightSpace(30),
            BlocBuilder<EtudiantCubit, EtudiantState>(
              builder: (context, state) {
                if (state is EtudiantLoading) {
                  return const _TableShimmer();
                }

                if (state is EtudiantError) {
                  return _ErrorState(
                    message: state.message,
                    onRetry: () =>
                        context.read<EtudiantCubit>().loadEtudiants(),
                  );
                }

                if (state is EtudiantLoaded) {
                  if (state.filtered.isEmpty) {
                    return Center(
                      child: Column(
                        children: [
                          HeightSpace(300),

                          Text(
                            "Aucune liste d'étudiants pour le moment.",
                            style: AppStyles.grey20w500.copyWith(
                              color: const Color(0xFF828282),
                              fontSize: 15.sp,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    );
                  }
                  return StudentsTable(
                    students: state.filtered.map(_toStudent).toList(),
                    onSupprimer: (student) {
                      print("Supprimer: ${student.nom}");
                    },
                    onModifier: (student) {
                      print("Modifier: ${student.nom}");
                    },
                    onArchiver: (student) {
                      print("Archiver: ${student.nom}");
                    },
                  );
                }

                return const SizedBox.shrink();
              },
            ),
          ],
        ),
      ),
    );
  }

  Student _toStudent(EtudiantModel e) => Student(
    issick: e.maladieCr,
    nom: e.nom,
    prenom: e.prenom,
    email: e.email,
    niveau: e.niveau,
    specialite: e.specialite,
    groupe: 'Groupe ${e.groupe}',
    matricule: e.matricule,
    dateNaissance: e.dateNaissance!,
    lieuNaissance: e.wilaya!,
  );
}

// ─────────────────────────────────────────────────────────────
// Shimmer
// ─────────────────────────────────────────────────────────────

class _ShimmerBox extends StatefulWidget {
  final double width;
  final double height;
  final double borderRadius;

  const _ShimmerBox({
    required this.width,
    required this.height,
    this.borderRadius = 6,
  });

  @override
  State<_ShimmerBox> createState() => _ShimmerBoxState();
}

class _ShimmerBoxState extends State<_ShimmerBox>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final Animation<Alignment> _beginAnim;
  late final Animation<Alignment> _endAnim;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    )..repeat();
    _beginAnim = AlignmentTween(
      begin: const Alignment(-2.0, 0),
      end: const Alignment(1.0, 0),
    ).animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeInOut));
    _endAnim = AlignmentTween(
      begin: const Alignment(-1.0, 0),
      end: const Alignment(2.0, 0),
    ).animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeInOut));
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _ctrl,
      builder: (_, __) => Container(
        width: widget.width,
        height: widget.height,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(widget.borderRadius),
          gradient: LinearGradient(
            begin: _beginAnim.value,
            end: _endAnim.value,
            colors: const [
              Color(0xFFE4EAF4),
              Color(0xFFF4F7FC),
              Color(0xFFE4EAF4),
            ],
          ),
        ),
      ),
    );
  }
}

class _TableShimmer extends StatelessWidget {
  const _TableShimmer();

  // Exact same column widths as StudentsTable
  static const double _totalWidth = 1500;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: EdgeInsets.all(20.w),
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.r),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 15,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        child: SizedBox(
          width: _totalWidth.w,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _buildShimmerHeader(),
              ...List.generate(9, (i) => _ShimmerRow(index: i)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildShimmerHeader() {
    return Container(
      // identical to _buildHeader: vertical 18.h, horizontal 15.w
      padding: EdgeInsets.symmetric(vertical: 18.h, horizontal: 15.w),
      color: const Color(0xFFE4EEFA),
      child: Row(
        children: [
          _headerCell(width: 120.w),
          _headerCell(width: 120.w),
          _headerCell(width: 220.w),
          _headerCell(width: 100.w),
          _headerCell(width: 150.w),
          _headerCell(width: 100.w),
          _headerCell(width: 130.w),
          _headerCell(width: 150.w),
          _headerCell(width: 150.w),
          _headerCell(width: 220.w),
        ],
      ),
    );
  }

  Widget _headerCell({required double width}) {
    return SizedBox(
      width: width,
      child: Align(
        alignment: Alignment.centerLeft,
        // matches 14.sp bold label height
        child: _ShimmerBox(width: width * 0.55, height: 18.h),
      ),
    );
  }
}

class _ShimmerRow extends StatelessWidget {
  final int index;
  const _ShimmerRow({required this.index});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(vertical: 14.h, horizontal: 15.w),
      decoration: BoxDecoration(
        color: index.isEven ? Colors.white : const Color(0xFFF8FAFC),
        border: Border(
          bottom: BorderSide(color: Colors.grey.shade200, width: 0.8),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          SizedBox(
            width: 120.w,
            child: Row(
              children: [
                _ShimmerBox(width: 68.w, height: 16.h),
                SizedBox(width: 5.w),
                _ShimmerBox(width: 25.w, height: 25.h, borderRadius: 4),
              ],
            ),
          ),
          // Prénom
          _rowCell(width: 120.w),
          // Email
          _rowCell(width: 220.w, textWidth: 160.w),
          // Niveau
          _rowCell(width: 100.w),
          // Spécialité
          _rowCell(width: 150.w),
          // Groupe
          _rowCell(width: 100.w),
          // Matricule
          _rowCell(width: 130.w),
          // Date Naissance
          _rowCell(width: 150.w),
          // Lieu Naissance
          _rowCell(width: 150.w),
          // Actions — matches padding: 7.w / 6.h on real buttons
          SizedBox(
            width: 220.w,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                _ShimmerBox(width: 68.w, height: 32.h, borderRadius: 8),
                SizedBox(width: 5.w),
                _ShimmerBox(width: 58.w, height: 32.h, borderRadius: 8),
                SizedBox(width: 5.w),
                _ShimmerBox(width: 62.w, height: 32.h, borderRadius: 8),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _rowCell({required double width, double? textWidth}) {
    return SizedBox(
      width: width,
      child: _ShimmerBox(width: textWidth ?? width * 0.65, height: 16.h),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────

class _EmptyState extends StatelessWidget {
  final bool isSearching;
  const _EmptyState({required this.isSearching});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: 24.w),
      child: Container(
        width: double.infinity,
        padding: EdgeInsets.symmetric(vertical: 60.h, horizontal: 24.w),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16.r),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF0969BB).withOpacity(0.06),
              blurRadius: 20,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80.w,
              height: 80.w,
              decoration: const BoxDecoration(
                color: Color(0xFFF0F4FF),
                shape: BoxShape.circle,
              ),
              child: Icon(
                isSearching
                    ? Icons.search_off_rounded
                    : Icons.people_outline_rounded,
                size: 36.sp,
                color: const Color(0xFF0969BB).withOpacity(0.45),
              ),
            ),
            SizedBox(height: 20.h),
            Text(
              isSearching
                  ? 'Aucun résultat trouvé'
                  : "Aucune liste d'étudiants",
              style: TextStyle(
                color: const Color(0xFF1A1A2E),
                fontSize: 17.sp,
                fontWeight: FontWeight.w600,
              ),
            ),
            SizedBox(height: 8.h),
            Text(
              isSearching
                  ? "Aucun étudiant ne correspond à votre recherche.\nEssayez avec d'autres termes."
                  : "Il n'y a aucun étudiant enregistré pour le moment.\nCommencez par créer ou importer des comptes.",
              textAlign: TextAlign.center,
              style: TextStyle(
                color: const Color(0xFF828282),
                fontSize: 13.sp,
                height: 1.65,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Error state
// ─────────────────────────────────────────────────────────────

class _ErrorState extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _ErrorState({required this.message, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: 24.w, vertical: 40.h),
      child: Column(
        children: [
          HeightSpace(100),
          Center(
            child: Container(
              width: 250.w,
              padding: EdgeInsets.symmetric(vertical: 40.h, horizontal: 24.w),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16.r),
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF0969BB).withOpacity(0.06),
                    blurRadius: 20,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.error_outline_rounded,
                    size: 42.sp,
                    color: Colors.red.withOpacity(0.7),
                  ),
                  SizedBox(height: 16.h),
                  Text(
                    message,
                    textAlign: TextAlign.center,
                    style: AppStyles.grey20w500.copyWith(
                      color: const Color(0xFF828282),
                      fontSize: 15.sp,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  SizedBox(height: 20.h),
                  ElevatedButton.icon(
                    onPressed: onRetry,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Réessayer'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF0969BB),
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10.r),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
