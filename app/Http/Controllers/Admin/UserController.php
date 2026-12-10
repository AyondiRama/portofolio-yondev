<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Users/Index', [
            'users' => User::with('roles:id,name')
                ->select(['id', 'name', 'email', 'is_active', 'created_at'])
                ->orderBy('id')
                ->get(),
            'roles' => Role::select(['id', 'name'])->orderBy('name')->get(),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'is_active' => true,
        ]);

        $user->assignRole($validated['role']);

        $this->auditLogger->log(
            event: 'created',
            auditableType: User::class,
            auditableId: $user->id,
            newValues: ['name' => $user->name, 'email' => $user->email, 'role' => $validated['role']],
            request: $request,
        );

        return redirect()->route('admin.users.index')
            ->with('success', "Pengguna \"{$user->name}\" berhasil ditambahkan.");
    }

    public function toggleActive(Request $request, User $user): RedirectResponse
    {
        $user->load('roles');

        if ($user->hasRole('admin') && $user->is_active) {
            $activeAdmins = User::role('admin')->where('is_active', true)->count();
            if ($activeAdmins <= 1) {
                return back()->with('error', 'AKSI DITOLAK: Akun admin terakhir yang aktif tidak dapat dinonaktifkan.');
            }
        }

        $oldActive = $user->is_active;
        $user->update(['is_active' => ! $user->is_active]);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: User::class,
            auditableId: $user->id,
            oldValues: ['is_active' => $oldActive],
            newValues: ['is_active' => $user->is_active],
            request: $request,
        );

        $status = $user->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Pengguna \"{$user->name}\" berhasil {$status}.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        $user->load('roles');

        if ($user->id === Auth::id()) {
            return back()->with('error', 'AKSI DITOLAK: Anda tidak dapat menghapus akun Anda sendiri.');
        }

        if ($user->hasRole('admin')) {
            $activeAdmins = User::role('admin')->where('is_active', true)->count();
            if ($activeAdmins <= 1) {
                return back()->with('error', 'AKSI DITOLAK: Akun admin terakhir yang aktif dilindungi oleh sistem dan tidak dapat dihapus.');
            }
        }

        $userId = $user->id;
        $oldData = $user->toArray();
        $name = $user->name;
        $user->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: User::class,
            auditableId: $userId,
            oldValues: $oldData,
            request: $request,
        );

        return redirect()->route('admin.users.index')
            ->with('success', "Pengguna \"{$name}\" berhasil dihapus.");
    }
}
