<?php

declare(strict_types=1);

namespace App\Http\Requests\Task;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FilterTasksRequest extends FormRequest
{
    /**
     * TaskPolicy has already checked access in the controller middleware.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, ValidationRule|string>>
     */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::enum(TaskStatus::class)],
            'priority' => ['nullable', Rule::enum(TaskPriority::class)],
            'search' => ['nullable', 'string', 'max:255'],
            'page' => ['nullable', 'integer', 'between:1,1000000'],
        ];
    }

    /**
     * The filters as named arguments for the task service.
     *
     * @return array{status: ?TaskStatus, priority: ?TaskPriority, search: ?string}
     */
    public function filters(): array
    {
        return [
            'status' => $this->enum('status', TaskStatus::class),
            'priority' => $this->enum('priority', TaskPriority::class),
            'search' => $this->validated('search'),
        ];
    }
}
