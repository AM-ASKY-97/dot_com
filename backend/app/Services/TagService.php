<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Tag;
use App\Repositories\Contracts\TagRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class TagService
{
    public function __construct(private readonly TagRepositoryInterface $tags) {}

    /**
     * @return Collection<int, Tag>
     */
    public function getTags(): Collection
    {
        return $this->tags->getAll();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function createTag(array $attributes): Tag
    {
        return $this->tags->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function updateTag(Tag $tag, array $attributes): Tag
    {
        return $this->tags->update($tag, $attributes);
    }

    /**
     * Detaches the tag from its tasks and deletes it together, or does neither.
     */
    public function deleteTag(Tag $tag): void
    {
        DB::transaction(function () use ($tag): void {
            $this->tags->detachTasks($tag);
            $this->tags->delete($tag);
        });
    }
}
