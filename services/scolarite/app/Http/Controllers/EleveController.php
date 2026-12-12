<?php

namespace App\Http\Controllers;

use App\Models\Eleve;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EleveController extends Controller
{
    // GET /api/eleves
    public function index()
    {
        return Eleve::orderBy('nom')->orderBy('prenom')->get();
    }

    // GET /api/eleves/{eleve}
    public function show(Eleve $eleve)
    {
        return $eleve;
    }

    // POST /api/eleves
    public function store(Request $request)
    {
        $data = $request->validate([
            'matricule' => ['required', 'string', 'max:50', 'unique:eleves'],
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'date_naissance' => ['required', 'date_format:Y-m-d', 'before:today'],
            'adresse' => ['nullable', 'string', 'max:255'],
            'parent_id' => ['required', 'integer', 'min:1'],
        ]);

        return response()->json(Eleve::create($data), 201);
    }

    // PUT /api/eleves/{eleve}
    public function update(Request $request, Eleve $eleve)
    {
        $data = $request->validate([
            'matricule' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('eleves')->ignore($eleve)],
            'nom' => ['sometimes', 'required', 'string', 'max:100'],
            'prenom' => ['sometimes', 'required', 'string', 'max:100'],
            'date_naissance' => ['sometimes', 'required', 'date_format:Y-m-d', 'before:today'],
            'adresse' => ['sometimes', 'nullable', 'string', 'max:255'],
            'parent_id' => ['sometimes', 'required', 'integer', 'min:1'],
        ]);

        $eleve->update($data);

        return $eleve;
    }

    // DELETE /api/eleves/{eleve}
    public function destroy(Eleve $eleve)
    {
        $eleve->delete();

        return response()->noContent();
    }
}