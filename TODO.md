# Task: Refactor Profile/Settings Cubits and Navigation

## Objective
Refactor the settings and profile features to:
1. Remove manual instance creation in cubits (use DI like Justificatifs)
2. Remove jsonEncode/jsonDecode usage
3. Update profile and header_card navigation to use Bloc pattern

## Steps to Complete:

### Step 1: Update SecureStorage
- [x] Add methods to save/get profile as Map (not JSON string)
- [x] Keep existing methods for backward compatibility or update them

### Step 2: Update ProfileCubit
- [x] Receive SecureStorage via constructor DI (like JustificatifsCubit)
- [x] Remove jsonEncode/jsonDecode - use Map directly
- [x] Update service_locator to inject SecureStorage

### Step 3: Update Home Screen
- [x] Remove duplicate local state variables
- [x] Use BlocBuilder to access profile state directly
- [x] Use BlocListener for state changes

### Step 4: Update HeaderCard
- [x] Get profile from BlocBuilder instead of parameters
- [x] Update to use context.read() pattern

### Step 5: Update Router for Profile Screen
- [x] Update profile route to use BlocProvider
- [x] Remove profile from extra parameters
- [x] ProfileScreen should use BlocBuilder

### Step 6: Test and Verify
- [ ] Verify app compiles
- [ ] Test profile loading
- [ ] Test navigation
