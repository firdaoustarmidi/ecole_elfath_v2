<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Eleve extends Model
{
    public $timestamps = false;

    protected $fillable = ['matricule', 'nom', 'prenom', 'date_naissance', 'adresse', 'parent_id'];

    protected $casts = ['date_naissance' => 'date:Y-m-d', 'parent_id' => 'integer'];
}