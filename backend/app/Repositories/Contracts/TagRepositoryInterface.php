<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Models\Tag;
use Illuminate\Database\Eloquent\Collection;

interface TagRepositoryInterface
{
    /**
     * @return Collection<int, Tag>
     */
    public function getAll(): Collection;

    public function findById(int $id): ?Tag;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Tag;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Tag $tag, array $attributes): Tag;

    public function delete(Tag $tag): void;

    /**
     * @return int The number of tasks detached.
     */
    public function detachTasks(Tag $tag): int;
}
