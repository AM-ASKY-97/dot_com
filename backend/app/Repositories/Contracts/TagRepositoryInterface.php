<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Models\Tag;
use Illuminate\Database\Eloquent\Collection;

interface TagRepositoryInterface
{
    /**
     * All tags, ordered by name.
     *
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

    /**
     * Deletes the tag and, through the foreign key, its links to tasks.
     */
    public function delete(Tag $tag): void;

    /**
     * Removes the tag from every task but keeps the tag itself.
     *
     * @return int The number of tasks detached.
     */
    public function detachTasks(Tag $tag): int;
}
