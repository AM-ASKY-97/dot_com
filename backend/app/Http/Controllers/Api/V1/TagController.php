<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tag\StoreTagRequest;
use App\Http\Requests\Tag\UpdateTagRequest;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Services\TagService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

/**
 * Tags are shared, so any logged in user can manage them and there is no policy.
 */
class TagController extends Controller
{
    public function __construct(private readonly TagService $tagService) {}

    public function index(): JsonResponse
    {
        return ApiResponse::success(
            TagResource::collection($this->tagService->getTags()),
            'Tags retrieved successfully.',
        );
    }

    public function store(StoreTagRequest $request): JsonResponse
    {
        $tag = $this->tagService->createTag($request->validated());

        return ApiResponse::created(TagResource::make($tag), 'Tag created successfully.');
    }

    public function show(Tag $tag): JsonResponse
    {
        return ApiResponse::success(TagResource::make($tag), 'Tag retrieved successfully.');
    }

    public function update(UpdateTagRequest $request, Tag $tag): JsonResponse
    {
        $tag = $this->tagService->updateTag($tag, $request->validated());

        return ApiResponse::success(TagResource::make($tag), 'Tag updated successfully.');
    }

    public function destroy(Tag $tag): JsonResponse
    {
        $this->tagService->deleteTag($tag);

        return ApiResponse::success(message: 'Tag deleted successfully.');
    }
}
