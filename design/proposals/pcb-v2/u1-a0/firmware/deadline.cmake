# SPDX-License-Identifier: GPL-3.0-or-later
# deadline.c includes the pinned activity.c, so do not link a second copy.
set_source_files_properties("${APPLICATION_SOURCE_DIR}/src/activity.c"
  TARGET_DIRECTORY app PROPERTIES HEADER_FILE_ONLY TRUE)
target_sources(app PRIVATE "${CMAKE_CURRENT_LIST_DIR}/deadline.c")
set_source_files_properties("${CMAKE_CURRENT_LIST_DIR}/deadline.c"
  TARGET_DIRECTORY app PROPERTIES INCLUDE_DIRECTORIES "${APPLICATION_SOURCE_DIR}/src")
