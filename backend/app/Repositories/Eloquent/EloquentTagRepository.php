<?php

declare(strict_types=1);

namespace App\Repositories\Eloquent;

use App\Models\Tag;
use App\Repositories\Contracts\TagRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class EloquentTagRepository implements TagRepositoryInterface
{
    public function getAll(): Collection
    {
        return Tag::orderBy('name')->get();
    }

    public function findById(int $id): ?Tag
    {
        return Tag::find($id);
    }

    public function create(array $attributes): Tag
    {
        return Tag::create($attributes);
    }

    public function update(Tag $tag, array $attributes): Tag
    {
        $tag->update($attributes);

        return $tag;
    }

    public function delete(Tag $tag): void
    {
        $tag->delete();
    }

    public function detachTasks(Tag $tag): int
    {
        return $tag->tasks()->detach();
    }
}
