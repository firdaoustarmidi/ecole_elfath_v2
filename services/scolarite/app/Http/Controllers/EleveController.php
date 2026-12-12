<?php

namespace App\Http\Controllers;

use App\Models\Eleve;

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
}