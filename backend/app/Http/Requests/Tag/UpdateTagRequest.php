<?php

declare(strict_types=1);

namespace App\Http\Requests\Tag;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTagRequest extends FormRequest
{
    /**
     * Any logged in user can manage tags.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * The tag being updated is ignored, so saving it with its own name is not a duplicate.
     *
     * @return array<string, array<int, ValidationRule|string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('tags', 'name')->ignore($this->route('tag'))],
        ];
    }
}
