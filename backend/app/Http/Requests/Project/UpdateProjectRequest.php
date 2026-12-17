<?php

declare(strict_types=1);

namespace App\Http\Requests\Project;

use Illuminate\Contracts\Validation\ValidationRule;

class UpdateProjectRequest extends StoreProjectRequest
{
    /**
     * The StoreProjectRequest rules, each applied only when its field is sent.
     *
     * @return array<string, array<int, ValidationRule|string>>
     */
    public function rules(): array
    {
        return array_map(
            fn (array $rules): array => ['sometimes', ...$rules],
            parent::rules(),
        );
    }
}
