<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TaskController extends Controller
{
    /** Daftar pekerjaan yang dapat dilihat pengguna. */
    public function index(Request $request): JsonResponse
    {
        $query = Task::query()
            ->with(['requester:id,name,avatar_path', 'runner:id,name,avatar_path'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('category'), fn ($q) => $q->where('category', $request->string('category')))
            ->when($request->filled('q'), function ($q) use ($request) {
                $term = trim((string) $request->query('q'));
                $q->where(fn ($sub) => $sub
                    ->where('title', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%")
                    ->orWhere('pickup_label', 'like', "%{$term}%")
                    ->orWhere('dropoff_label', 'like', "%{$term}%"));
            })
            ->latest();

        return response()->json($query->paginate(min(max((int) $request->query('per_page', 12), 1), 50)));
    }

    /** Detail satu pekerjaan. */
    public function show(Task $task): JsonResponse
    {
        $task->load(['requester:id,name,avatar_path', 'runner:id,name,avatar_path']);
        return response()->json(['data' => $task]);
    }

    /** Membuat pekerjaan baru untuk akun yang sedang login. */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:10000'],
            'category' => ['nullable', 'string', 'max:100'],
            'category_source' => ['sometimes', Rule::in(['manual', 'ml', 'system'])],
            'urgency' => ['sometimes', Rule::in(['low', 'normal', 'high', 'urgent'])],
            'suggested_price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'final_price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'pickup_lat' => ['required', 'numeric', 'between:-90,90'],
            'pickup_lng' => ['required', 'numeric', 'between:-180,180'],
            'pickup_label' => ['nullable', 'string', 'max:255'],
            'dropoff_lat' => ['nullable', 'numeric', 'between:-90,90', 'required_with:dropoff_lng'],
            'dropoff_lng' => ['nullable', 'numeric', 'between:-180,180', 'required_with:dropoff_lat'],
            'dropoff_label' => ['nullable', 'string', 'max:255'],
            'deadline_at' => ['nullable', 'date', 'after:now'],
        ]);

        if (array_key_exists('dropoff_lng', $validated) && ! array_key_exists('dropoff_lat', $validated)) {
            return response()->json(['message' => 'Koordinat tujuan harus memiliki latitude dan longitude.'], 422);
        }

        $task = $request->user()->tasksRequested()->create($validated + ['status' => 'pending']);
        $task->load(['requester:id,name,avatar_path']);

        return response()->json(['message' => 'Pekerjaan berhasil dibuat.', 'data' => $task], 201);
    }

    /** Mengubah pekerjaan milik sendiri selama belum diambil helper. */
    public function update(Request $request, Task $task): JsonResponse
    {
        abort_unless($task->requester_id === $request->user()->id, 403, 'Kamu tidak memiliki pekerjaan ini.');
        abort_unless($task->status === 'pending', 409, 'Pekerjaan hanya dapat diubah selama belum diambil.');

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string', 'max:10000'],
            'category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'urgency' => ['sometimes', Rule::in(['low', 'normal', 'high', 'urgent'])],
            'suggested_price' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:99999999.99'],
            'final_price' => ['sometimes', 'required', 'numeric', 'min:0', 'max:99999999.99'],
            'pickup_lat' => ['sometimes', 'required', 'numeric', 'between:-90,90'],
            'pickup_lng' => ['sometimes', 'required', 'numeric', 'between:-180,180'],
            'pickup_label' => ['sometimes', 'nullable', 'string', 'max:255'],
            'dropoff_lat' => ['sometimes', 'nullable', 'numeric', 'between:-90,90', 'required_with:dropoff_lng'],
            'dropoff_lng' => ['sometimes', 'nullable', 'numeric', 'between:-180,180'],
            'dropoff_label' => ['sometimes', 'nullable', 'string', 'max:255'],
            'deadline_at' => ['sometimes', 'nullable', 'date', 'after:now'],
        ]);

        $task->update($validated);
        return response()->json(['message' => 'Pekerjaan berhasil diperbarui.', 'data' => $task->fresh()]);
    }

    /** Membatalkan pekerjaan yang belum diambil helper. */
    public function cancel(Request $request, Task $task): JsonResponse
    {
        abort_unless($task->requester_id === $request->user()->id, 403, 'Kamu tidak memiliki pekerjaan ini.');
        abort_unless($task->status === 'pending', 409, 'Pekerjaan ini tidak dapat dibatalkan pada status sekarang.');

        $task->update(['status' => 'cancelled', 'cancelled_at' => now()]);
        return response()->json(['message' => 'Pekerjaan berhasil dibatalkan.', 'data' => $task->fresh()]);
    }

    /** Menghapus pekerjaan milik sendiri yang belum diproses. */
    public function destroy(Request $request, Task $task): JsonResponse
    {
        abort_unless($task->requester_id === $request->user()->id, 403, 'Kamu tidak memiliki pekerjaan ini.');
        abort_unless(in_array($task->status, ['pending', 'cancelled'], true), 409, 'Pekerjaan yang sudah diproses tidak dapat dihapus.');

        $task->delete();
        return response()->json(['message' => 'Pekerjaan berhasil dihapus.']);
    }
}
