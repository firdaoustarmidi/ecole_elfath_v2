<?php

return [
    'required' => 'Le champ :attribute est obligatoire.',
    'string' => 'Le champ :attribute doit être un texte.',
    'integer' => 'Le champ :attribute doit être un nombre entier.',
    'unique' => 'Ce champ :attribute est déjà utilisé.',
    'date_format' => 'Le champ :attribute doit respecter le format :format.',
    'before' => 'Le champ :attribute doit être une date passée.',
    'min' => ['numeric' => 'Le champ :attribute doit être au moins égal à :min.'],
    'max' => ['string' => 'Le champ :attribute ne peut pas dépasser :max caractères.'],

    'attributes' => [
        'prenom' => 'prénom',
        'date_naissance' => 'date de naissance',
        'parent_id' => 'parent',
    ],
];